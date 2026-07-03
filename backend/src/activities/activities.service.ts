import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService) {}

  async getGoal(userId: number) {
    try {
      return await this.prisma.activityGoal.findUnique({
        where: { userId },
      });
    } catch (err) {
      console.error('getGoal error:', err);
      return null;
    }
  }

  async setGoal(userId: number, body: { activityType: string; targetValue: number }) {
    try {
      return await this.prisma.activityGoal.upsert({
        where: { userId },
        update: {
          activityType: body.activityType.toUpperCase(),
          targetValue: Number(body.targetValue),
        },
        create: {
          userId,
          activityType: body.activityType.toUpperCase(),
          targetValue: Number(body.targetValue),
          timeframe: 'WEEKLY',
        },
      });
    } catch (err) {
      console.error('setGoal error:', err);
      return null;
    }
  }

  async getLogs(userId: number) {
    try {
      return await this.prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    } catch (err) {
      console.error('getLogs error:', err);
      return [];
    }
  }

  async createLog(
    userId: number,
    body: {
      activityType: string;
      duration: number;
      metricValue: number;
      extraInfo?: any;
      notes?: string;
    },
  ) {
    try {
      const extraInfoString = body.extraInfo
        ? typeof body.extraInfo === 'string'
          ? body.extraInfo
          : JSON.stringify(body.extraInfo)
        : null;

      return await this.prisma.activityLog.create({
        data: {
          userId,
          activityType: body.activityType.toUpperCase(),
          duration: Number(body.duration),
          metricValue: Number(body.metricValue),
          extraInfo: extraInfoString,
          notes: body.notes || null,
        },
      });
    } catch (err) {
      console.error('createLog error:', err);
      return null;
    }
  }
}
