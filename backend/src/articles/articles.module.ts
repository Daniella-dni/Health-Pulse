import { Module } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { ArticlesController } from './articles.controller';
import { GuardianService } from './guardian.service';
import { PrismaModule } from '../prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ArticlesService, GuardianService],
  controllers: [ArticlesController],
  exports: [ArticlesService],
})
export class ArticlesModule {}
