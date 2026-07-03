import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BiometricsService } from './biometrics.service';

@Controller('biometrics')
export class BiometricsController {
  constructor(private biometricsService: BiometricsService) {}

  @Get('latest/:userId')
  async getLatest(@Param('userId') userId: string) {
    return this.biometricsService.getLatest(Number(userId));
  }

  @Get('history/:userId')
  async getHistory(@Param('userId') userId: string) {
    return this.biometricsService.getHistory(Number(userId));
  }

  @Post(':userId')
  async create(@Param('userId') userId: string, @Body() body: any) {
    return this.biometricsService.create(Number(userId), body);
  }
}
