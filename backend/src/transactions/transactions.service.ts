import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';
import { QueryTransactionDto } from './dto/query-transaction.dto.js';
import { TransactionType } from '../../generated/prisma/client.js';

@Injectable()
export class TransactionsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async findAll(userId: string, query: QueryTransactionDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }
    if (query.type) {
      where.type = query.type;
    }
    if (query.search) {
      where.OR = [
        { merchant: { contains: query.search, mode: 'insensitive' } },
        { note: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) where.date.lte = new Date(query.endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const transaction = await this.prisma.transaction.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        type: dto.type,
        amount: dto.amount,
        merchant: dto.merchant,
        note: dto.note,
        date: new Date(dto.date),
        source: dto.source ?? 'MANUAL',
      },
      include: { category: true },
    });

    const month = new Date(dto.date).toISOString().slice(0, 7);
    this.notificationsService.checkBudgetAndNotify(userId, month).catch(() => {});

    return transaction;
  }

  async update(id: string, userId: string, dto: UpdateTransactionDto) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Transaction not found');
    }

    return this.prisma.transaction.update({
      where: { id },
      data: {
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.merchant !== undefined && { merchant: dto.merchant }),
        ...(dto.note !== undefined && { note: dto.note }),
        ...(dto.date !== undefined && { date: new Date(dto.date) }),
      },
      include: { category: true },
    });
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Transaction not found');
    }

    await this.prisma.transaction.delete({ where: { id } });
    return { deleted: true };
  }

  async summary(userId: string, month: string) {
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: startDate, lt: endDate },
      },
      include: { category: true },
    });

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryMap = new Map<
      string,
      { categoryId: string; categoryName: string; icon: string; color: string; spent: number }
    >();

    for (const tx of transactions) {
      if (tx.type === TransactionType.INCOME) {
        totalIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
        const existing = categoryMap.get(tx.categoryId);
        if (existing) {
          existing.spent += tx.amount;
        } else {
          categoryMap.set(tx.categoryId, {
            categoryId: tx.categoryId,
            categoryName: tx.category.name,
            icon: tx.category.icon,
            color: tx.category.color,
            spent: tx.amount,
          });
        }
      }
    }

    const budgets = await this.prisma.budget.findMany({
      where: { userId, month },
    });

    const budgetMap = new Map<string, number>();
    for (const b of budgets) {
      if (b.categoryId) {
        budgetMap.set(b.categoryId, b.amount);
      }
    }

    const categoryBreakdown = Array.from(categoryMap.values()).map((cat) => ({
      ...cat,
      budget: budgetMap.get(cat.categoryId) ?? null,
    }));

    return { totalIncome, totalExpenses, categoryBreakdown };
  }
}
