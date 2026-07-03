import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';

@Controller('articles')
export class ArticlesController {
  constructor(private articlesService: ArticlesService) {}

  @Get()
  async getAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
  ) {
    return this.articlesService.getAll(search, category);
  }

  @Get('favorites/:userId')
  async getFavorites(@Param('userId') userId: string) {
    return this.articlesService.getFavorites(Number(userId));
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.articlesService.getOne(Number(id));
  }

  @Post(':id/favorite')
  async toggleFavorite(
    @Param('id') id: string,
    @Body('userId') userId: number,
  ) {
    return this.articlesService.toggleFavorite(userId, Number(id));
  }
}
