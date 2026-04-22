import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../prisma/prisma.service.js';
import type { User } from '../../generated/prisma/client.js';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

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
    const masterOtp = this.configService.get<string>('MASTER_OTP');
    const otp =
      masterOtp || String(Math.floor(100000 + Math.random() * 900000));

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await this.prisma.otpSession.create({
      data: { phone, otp, expiresAt },
    });

    return { message: 'OTP sent' };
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

    if (session.otp !== otp) {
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

    return { token: this.generateToken(user) };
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

    return { token: this.generateToken(user) };
  }

  private generateToken(user: User): string {
    return this.jwtService.sign({ sub: user.id, email: user.email });
  }
}
