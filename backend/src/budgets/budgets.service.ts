import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBudgetDto } from './dto/create-budget.dto.js';
import { UpdateBudgetDto } from './dto/update-budget.dto.js';

@Injectable()
export class BudgetsService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string, month: string) {
    return this.prisma.budget.findMany({
      where: { userId, month },
      include: { category: true },
    });
  }

  async upsert(userId: string, dto: CreateBudgetDto) {
    const categoryId = dto.categoryId || null;

    // Prisma @@unique composites don't match null values properly,
    // so we use findFirst + update/create for the no-category case.
    const existing = await this.prisma.budget.findFirst({
      where: {
        userId,
        categoryId,
        month: dto.month,
      },
    });

    if (existing) {
      return this.prisma.budget.update({
        where: { id: existing.id },
        data: { amount: dto.amount },
      });
    }

    return this.prisma.budget.create({
      data: {
        userId,
        categoryId,
        amount: dto.amount,
        month: dto.month,
      },
    });
  }

  update(id: string, userId: string, dto: UpdateBudgetDto) {
    return this.prisma.budget.update({
      where: { id, userId },
      data: { amount: dto.amount },
    });
  }
}
