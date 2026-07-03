import { Module } from '@nestjs/common';
import { BiometricsService } from './biometrics.service';
import { BiometricsController } from './biometrics.controller';

@Module({
  providers: [BiometricsService],
  controllers: [BiometricsController],
  exports: [BiometricsService],
})
export class BiometricsModule {}
