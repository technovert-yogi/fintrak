import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { NotificationType } from '../../generated/prisma/client.js';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  markRead(id: string, userId: string) {
    return this.prisma.notification.update({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  createNotification(userId: string, type: NotificationType, title: string, body: string) {
    return this.prisma.notification.create({
      data: { userId, type, title, body },
    });
  }

  async checkBudgetAndNotify(userId: string, month: string) {
    const budgets = await this.prisma.budget.findMany({
      where: { userId, month },
      include: { category: true },
    });

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    for (const budget of budgets) {
      const where: Record<string, unknown> = {
        userId,
        type: 'EXPENSE',
        date: { gte: startDate, lt: endDate },
      };
      if (budget.categoryId) {
        where.categoryId = budget.categoryId;
      }

      const transactions = await this.prisma.transaction.findMany({ where: where as any });
      const spent = transactions.reduce((sum, t) => sum + t.amount, 0);
      const pct = Math.round((spent / budget.amount) * 100);

      const categoryLabel = budget.category?.name ?? 'Overall';

      if (pct >= 100) {
        const existing = await this.prisma.notification.findFirst({
          where: {
            userId,
            title: { contains: `${categoryLabel} budget exceeded` },
            createdAt: { gte: startDate },
          },
        });
        if (!existing) {
          await this.createNotification(
            userId,
            'WARNING',
            `${categoryLabel} budget exceeded!`,
            `You've spent ₹${spent.toLocaleString('en-IN')} against your ₹${budget.amount.toLocaleString('en-IN')} budget for ${categoryLabel}.`,
          );
        }
      } else if (pct >= 80) {
        const existing = await this.prisma.notification.findFirst({
          where: {
            userId,
            title: { contains: `${categoryLabel} budget at ${pct >= 90 ? '90' : '80'}%` },
            createdAt: { gte: startDate },
          },
        });
        if (!existing) {
          await this.createNotification(
            userId,
            'ALERT',
            `${categoryLabel} budget at ${pct}%`,
            `You've used ${pct}% of your ₹${budget.amount.toLocaleString('en-IN')} ${categoryLabel} budget. ₹${(budget.amount - spent).toLocaleString('en-IN')} remaining.`,
          );
        }
      }
    }
  }
}
