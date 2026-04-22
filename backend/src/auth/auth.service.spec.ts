import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;
  let configService: any;

  beforeEach(async () => {
    prisma = {
      otpSession: {
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      user: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
      },
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-token'),
      verify: jest.fn(),
    };

    configService = {
      get: jest.fn((key: string) => {
        const map: Record<string, string> = {
          GOOGLE_CLIENT_ID: 'test-google-client-id',
          JWT_SECRET: 'test-secret',
          MASTER_OTP: '999999',
          NODE_ENV: 'test',
          TWOFACTOR_API_KEY: '',
        };
        return map[key];
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('sendOtp', () => {
    it('should create an OTP session', async () => {
      prisma.otpSession.create.mockResolvedValue({ id: '1' });

      const result = await service.sendOtp('+911234567890');

      expect(result).toEqual({ message: 'OTP sent' });
      expect(prisma.otpSession.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          phone: '+911234567890',
        }),
      });
    });
  });

  describe('verifyOtp', () => {
    it('should throw if no session found', async () => {
      prisma.otpSession.findFirst.mockResolvedValue(null);

      await expect(service.verifyOtp('+911234567890', '123456'))
        .rejects.toThrow(UnauthorizedException);
    });

    it('should throw if OTP expired', async () => {
      prisma.otpSession.findFirst.mockResolvedValue({
        id: '1',
        otp: '$2b$10$hash',
        expiresAt: new Date(Date.now() - 60000),
        verified: false,
      });

      await expect(service.verifyOtp('+911234567890', '123456'))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refreshToken', () => {
    it('should throw on invalid token', async () => {
      jwtService.verify.mockImplementation(() => { throw new Error('invalid'); });

      await expect(service.refreshToken('bad-token'))
        .rejects.toThrow(UnauthorizedException);
    });

    it('should throw if token type is not refresh', async () => {
      jwtService.verify.mockReturnValue({ sub: '1', type: 'access' });

      await expect(service.refreshToken('access-token'))
        .rejects.toThrow(UnauthorizedException);
    });

    it('should return new token pair for valid refresh token', async () => {
      const mockUser = { id: '1', email: 'test@test.com' };
      jwtService.verify.mockReturnValue({ sub: '1', type: 'refresh' });
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.refreshToken('valid-refresh-token');

      expect(result).toEqual({ token: 'mock-token', refreshToken: 'mock-token' });
    });
  });
});
