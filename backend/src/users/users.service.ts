import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  update(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async deleteAccount(id: string) {
    await this.prisma.notification.deleteMany({ where: { userId: id } });
    await this.prisma.transaction.deleteMany({ where: { userId: id } });
    await this.prisma.budget.deleteMany({ where: { userId: id } });
    await this.prisma.category.deleteMany({ where: { userId: id } });
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }
}
