import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TransactionsService } from './transactions.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let prisma: any;
  let notificationsService: any;

  beforeEach(async () => {
    prisma = {
      transaction: {
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      budget: { findMany: jest.fn() },
    };

    notificationsService = {
      checkBudgetAndNotify: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  describe('findAll', () => {
    it('should return paginated transactions', async () => {
      const mockTxns = [{ id: '1', amount: 100 }];
      prisma.transaction.findMany.mockResolvedValue(mockTxns);
      prisma.transaction.count.mockResolvedValue(1);

      const result = await service.findAll('user-1', {});

      expect(result).toEqual({ data: mockTxns, total: 1, page: 1, limit: 20 });
    });

    it('should apply search filter', async () => {
      prisma.transaction.findMany.mockResolvedValue([]);
      prisma.transaction.count.mockResolvedValue(0);

      await service.findAll('user-1', { search: 'swiggy' });

      expect(prisma.transaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ merchant: expect.anything() }),
            ]),
          }),
        }),
      );
    });
  });

  describe('create', () => {
    it('should create a transaction and check budgets', async () => {
      const mockTx = { id: '1', amount: 100, userId: 'user-1', category: { name: 'Food' } };
      prisma.transaction.create.mockResolvedValue(mockTx);

      const result = await service.create('user-1', {
        categoryId: 'cat-1',
        type: 'EXPENSE' as any,
        amount: 100,
        merchant: 'Swiggy',
        date: '2026-04-22',
      });

      expect(result).toEqual(mockTx);
      expect(notificationsService.checkBudgetAndNotify).toHaveBeenCalledWith('user-1', '2026-04');
    });
  });

  describe('remove', () => {
    it('should throw if transaction not found', async () => {
      prisma.transaction.findFirst.mockResolvedValue(null);

      await expect(service.remove('txn-1', 'user-1'))
        .rejects.toThrow(NotFoundException);
    });

    it('should delete transaction', async () => {
      prisma.transaction.findFirst.mockResolvedValue({ id: 'txn-1' });
      prisma.transaction.delete.mockResolvedValue({ id: 'txn-1' });

      const result = await service.remove('txn-1', 'user-1');
      expect(result).toEqual({ deleted: true });
    });
  });
});
