import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ActivitiesService } from './activities.service';

@Controller('activities')
export class ActivitiesController {
  constructor(private activitiesService: ActivitiesService) {}

  @Get('goal/:userId')
  async getGoal(@Param('userId') userId: string) {
    return this.activitiesService.getGoal(Number(userId));
  }

  @Post('goal/:userId')
  async setGoal(
    @Param('userId') userId: string,
    @Body() body: { activityType: string; targetValue: number },
  ) {
    return this.activitiesService.setGoal(Number(userId), body);
  }

  @Get('logs/:userId')
  async getLogs(@Param('userId') userId: string) {
    return this.activitiesService.getLogs(Number(userId));
  }

  @Post('logs/:userId')
  async createLog(
    @Param('userId') userId: string,
    @Body() body: {
      activityType: string;
      duration: number;
      metricValue: number;
      extraInfo?: any;
      notes?: string;
    },
  ) {
    return this.activitiesService.createLog(Number(userId), body);
  }
}
