import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { GuardianService } from './guardian.service';

@Injectable()
export class ArticlesService {
  constructor(
    private prisma: PrismaService,
    private guardian: GuardianService,
  ) {}

  async getAll(search?: string, category?: string) {
    // Fetch from Guardian API (always returns health-related articles)
    const guardianArticles = await this.guardian.searchArticles(search, category);

    // Also fetch from local database, gracefully handling DB unavailability
    let dbArticles: any[] = [];
    try {
      const where: any = {};

      if (category && category.toUpperCase() !== 'ALL TOPICS' && category.toUpperCase() !== 'ALL') {
        where.category = { equals: category.toUpperCase() };
      }

      if (search) {
        where.OR = [
          { title: { contains: search } },
          { content: { contains: search } },
        ];
      }

      dbArticles = await this.prisma.article.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });
    } catch (err) {
      // DB may be unavailable — Guardian results will still be returned
    }

    // Combine and deduplicate (prioritize Guardian for freshness)
    const combined = [...guardianArticles, ...dbArticles];
    const seen = new Set();
    const unique = combined.filter((article) => {
      const key = article.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique.sort(() => Math.random() - 0.5);
  }

  async getOne(id: number) {
    const article = await this.prisma.article.findUnique({
      where: { id },
    });
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return article;
  }

  async toggleFavorite(userId: number, articleId: number) {
    const existing = await this.prisma.favorite.findUnique({
      where: {
        userId_articleId: { userId, articleId },
      },
    });

    if (existing) {
      await this.prisma.favorite.delete({
        where: {
          userId_articleId: { userId, articleId },
        },
      });
      return { favorited: false };
    } else {
      await this.prisma.favorite.create({
        data: { userId, articleId },
      });
      return { favorited: true };
    }
  }

  async getFavorites(userId: number) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        article: true,
      },
    });
    return favorites.map((fav) => fav.article);
  }
}
