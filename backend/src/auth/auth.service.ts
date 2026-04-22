import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { User } from '../../generated/prisma/client.js';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
    );
  }

  async sendOtp(phone: string) {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    const masterOtp = this.configService.get<string>('MASTER_OTP');
    const otp =
      masterOtp && nodeEnv !== 'production'
        ? masterOtp
        : String(Math.floor(100000 + Math.random() * 900000));

    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await this.prisma.otpSession.create({
      data: { phone, otp: hashedOtp, expiresAt },
    });

    if (!masterOtp || nodeEnv === 'production') {
      await this.sendSmsVia2Factor(phone, otp);
    }

    return { message: 'OTP sent' };
  }

  private async sendSmsVia2Factor(phone: string, otp: string) {
    const apiKey = this.configService.get<string>('TWOFACTOR_API_KEY');
    if (!apiKey) {
      this.logger.warn('TWOFACTOR_API_KEY not configured, skipping SMS delivery');
      return;
    }

    const number = phone.replace(/^\+91/, '');

    try {
      const url = `https://2factor.in/API/V1/${apiKey}/SMS/+91${number}/${otp}/OTP1`;
      this.logger.log(`2Factor request: GET ${url.replace(apiKey, '***')}`);

      const response = await fetch(url);
      const data = await response.json() as { Status: string; Details: string };
      this.logger.log(`2Factor response: ${JSON.stringify(data)}`);

      if (data.Status !== 'Success') {
        this.logger.error(`2Factor error: ${JSON.stringify(data)}`);
      }
    } catch (err) {
      this.logger.error('Failed to send SMS via 2Factor', err);
    }
  }

  async verifyOtp(phone: string, otp: string) {
    const session = await this.prisma.otpSession.findFirst({
      where: { phone, verified: false },
      orderBy: { createdAt: 'desc' },
    });

    if (!session) {
      throw new UnauthorizedException('No OTP session found');
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException('OTP expired');
    }

    const isValid = await bcrypt.compare(otp, session.otp);
    if (!isValid) {
      throw new UnauthorizedException('Invalid OTP');
    }

    await this.prisma.otpSession.update({
      where: { id: session.id },
      data: { verified: true },
    });

    const user = await this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });

    return this.generateTokenPair(user);
  }

  async googleLogin(idToken: string) {
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload) {
      throw new UnauthorizedException('Invalid Google token');
    }

    const { email, name, picture, sub } = payload;

    const user = await this.prisma.user.upsert({
      where: { googleId: sub },
      update: { email, name, avatarUrl: picture },
      create: { googleId: sub, email, name, avatarUrl: picture },
    });

    return this.generateTokenPair(user);
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return this.generateTokenPair(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private generateTokenPair(user: User) {
    const accessToken = this.jwtService.sign(
      { sub: user.id, email: user.email, type: 'access' },
      { expiresIn: '15m' },
    );
    const refreshToken = this.jwtService.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: '30d' },
    );
    return { token: accessToken, refreshToken };
  }
}
