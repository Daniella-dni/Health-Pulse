import { Injectable, Logger } from '@nestjs/common';

interface GuardianArticle {
  id: string;
  webTitle: string;
  sectionName: string;
  webPublicationDate: string;
  fields?: {
    byline?: string;
    body?: string;
    thumbnail?: string;
    trailText?: string;
  };
}

interface GuardianResponse {
  response: {
    results: GuardianArticle[];
    pageSize: number;
    total: number;
  };
}

@Injectable()
export class GuardianService {
  private readonly logger = new Logger(GuardianService.name);
  private readonly apiKey = process.env.GUARDIAN_API_KEY;
  private readonly baseUrl = 'https://content.guardianapis.com';

  // Default health-related query applied when no user search is provided
  private readonly DEFAULT_HEALTH_QUERY =
    'health OR wellness OR nutrition OR fitness OR longevity OR exercise OR sleep OR metabolism OR recovery OR biohacking';

  // Map frontend category labels → Guardian section names
  private readonly categoryToSectionMap: Record<string, string[]> = {
    LONGEVITY: ['lifeandstyle', 'health'],
    METABOLISM: ['science', 'health'],
    COGNITIVE: ['science', 'technology'],
    RECOVERY: ['sport', 'lifeandstyle'],
  };

  async searchArticles(search?: string, category?: string): Promise<any[]> {
    try {
      if (!this.apiKey) {
        this.logger.warn('GUARDIAN_API_KEY not set — skipping Guardian fetch');
        return [];
      }

      // Only fetch articles published in the last hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const fromDate = oneHourAgo.toISOString();

      const params = new URLSearchParams({
        'api-key': this.apiKey,
        'show-fields': 'body,byline,thumbnail,trailText',
        'page-size': '20',
        'from-date': fromDate,
        'order-by': 'newest',
      });

      // Always search within health context
      const queryTerm = search
        ? `(${search}) AND (health OR wellness OR fitness OR nutrition OR longevity)`
        : this.DEFAULT_HEALTH_QUERY;
      params.append('q', queryTerm);

      // Apply section filter when a specific category is selected
      if (category && category.toUpperCase() !== 'ALL TOPICS') {
        const sections = this.categoryToSectionMap[category.toUpperCase()];
        if (sections && sections.length > 0) {
          params.append('section', sections.join('|'));
        }
      }

      const url = `${this.baseUrl}/search?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Guardian API error: ${response.status} ${response.statusText}`);
      }

      const data: GuardianResponse = await response.json();
      return this.transformArticles(data.response.results);
    } catch (error) {
      this.logger.error(`Guardian API call failed: ${error}`);
      return [];
    }
  }

  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  private transformArticles(guardianArticles: GuardianArticle[]): any[] {
    return guardianArticles.map((article) => {
      const rawBody = article.fields?.body || '';
      const trailText = article.fields?.trailText || '';
      const cleanBody = this.stripHtml(rawBody);
      const cleanTrail = this.stripHtml(trailText);

      // content = short preview for cards; body = full text for detail page
      const content = cleanTrail || cleanBody.substring(0, 300);
      const body = cleanBody || cleanTrail;

      return {
        id: this.hashId(article.id),
        title: article.webTitle,
        content,
        body,
        readTime: this.calculateReadTime(cleanBody || cleanTrail),
        category: this.mapCategory(article.sectionName),
        authorName: article.fields?.byline || 'The Guardian',
        authorTitle: 'Health Contributor',
        authorAvatar: '/images/avatars/default.png',
        imageUrl: article.fields?.thumbnail || '',
        isFeatured: false,
        source: 'guardian',
        externalUrl: article.id,
        publishedAt: article.webPublicationDate,
      };
    });
  }

  private mapCategory(section: string): string {
    const s = section.toLowerCase();
    if (s === 'health' || s === 'lifeandstyle') return 'LONGEVITY';
    if (s === 'science') return 'METABOLISM';
    if (s === 'technology' || s === 'tech') return 'COGNITIVE';
    if (s === 'sport') return 'RECOVERY';
    return 'LONGEVITY';
  }

  private calculateReadTime(content: string): string {
    const wordCount = content.split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(wordCount / 200));
    return `${mins} min`;
  }

  private hashId(guardianId: string): number {
    let hash = 0;
    for (let i = 0; i < guardianId.length; i++) {
      const char = guardianId.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash) % 1000000;
  }
}