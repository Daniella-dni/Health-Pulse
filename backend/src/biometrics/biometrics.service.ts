import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class BiometricsService {
  constructor(private prisma: PrismaService) {}

  async getLatest(userId: number) {
    try {
      return await this.prisma.biometric.findFirst({
        where: { userId },
        orderBy: { recordedDate: 'desc' },
      });
    } catch {
      return null;
    }
  }

  async getHistory(userId: number) {
    try {
      const records = await this.prisma.biometric.findMany({
        where: { userId },
        orderBy: { recordedDate: 'desc' },
        take: 7,
      });
      return records.reverse();
    } catch {
      return [];
    }
  }

  async create(userId: number, body: any) {
    try {
      return await this.prisma.biometric.create({
        data: {
          userId,
          sleepQuality: Number(body.sleepQuality),
          hrvVariability: Number(body.hrvVariability),
          vo2Max: Number(body.vo2Max),
          recoveryScore: Number(body.recoveryScore),
        },
      });
    } catch {
      return null;
    }
  }
}
