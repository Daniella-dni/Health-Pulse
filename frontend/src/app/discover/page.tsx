'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/utils/api';

interface Article {
  id: number;
  title: string;
  content: string;
  readTime: string;
  category: string;
  authorName: string;
  authorTitle: string;
  imageUrl: string;
  isFeatured: boolean;
  source?: string;
  externalUrl?: string;
  body?: string;
}

// Category-coloured badge letter (no emoji)
function CategoryBadge({ category }: { category: string }) {
  const upper = category?.toUpperCase() ?? 'H';
  const colors: Record<string, string> = {
    COGNITIVE:  '#8b5cf6',
    RECOVERY:   '#f97316',
    METABOLISM: '#06b6d4',
    LONGEVITY:  '#059669',
  };
  const color = colors[upper] ?? '#059669';
  return (
    <span
      className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded-full uppercase"
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
    >
      {upper.charAt(0) + upper.slice(1).toLowerCase()}
    </span>
  );
}

export default function Discover() {
  const [articles, setArticles]             = useState<Article[]>([]);
  const [loading, setLoading]               = useState(true);
  const [search, setSearch]                 = useState('');
  const [category, setCategory]             = useState('ALL TOPICS');
  const [featuredArticle, setFeaturedArticle] = useState<Article | null>(null);

  const categories = ['ALL TOPICS', 'LONGEVITY', 'METABOLISM', 'COGNITIVE', 'RECOVERY'];

  useEffect(() => {
    fetchArticles();
  }, [category, search]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const data = await apiFetch(`/articles?category=${category}&search=${search}`);
      setArticles(data);
      const guardianArticle = data.find((a: Article) => a.source === 'guardian');
      const featuredDb = data.find((a: Article) => a.isFeatured);
      
      if (guardianArticle) {
        setFeaturedArticle(guardianArticle);
      } else if (featuredDb) {
        setFeaturedArticle(featuredDb);
      } else if (data.length > 0) {
        setFeaturedArticle(data[0]);
      }
    } catch (e) {
      console.error('Failed to load articles:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative pb-20">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/30 z-0" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 flex flex-col gap-12">

      {/* Search Input */}
      <div className="flex justify-end items-center gap-4 -mb-4">
        <div className="relative w-80">
          <input
            type="text"
            placeholder="Search protocols, bio-data..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/80 backdrop-blur-md border border-white/40 placeholder-muted-green/60 text-sm rounded-full py-2.5 pl-10 pr-4 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all shadow-sm text-forest-dark"
          />
          <svg
            className="absolute left-3.5 top-3 w-4 h-4 text-muted-green/60"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Hero Header */}
      {featuredArticle && (
      <div
        className="bg-white/10 backdrop-blur-xl rounded-[2.5rem] overflow-hidden min-h-[420px] p-10 md:p-16 flex flex-col md:flex-row items-center gap-8 border border-white/20 shadow-2xl relative"
      >
        {/* Ambient glows */}
        <div className="absolute right-0 top-0 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.18) 0%, transparent 70%)' }} />
        <div className="absolute left-1/2 bottom-0 w-[300px] h-[200px] rounded-full blur-[80px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)' }} />

        <div className="flex-1 z-10 flex flex-col items-start gap-6">
          <div className="flex gap-2">
            <span className="bg-emerald-accent text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase"
              style={{ color: '#ffffff' }}>
              Featured Trend
            </span>
            <span className="bg-white/70 border border-forest-border text-muted-green text-[9px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase">
              {featuredArticle.category || 'Bio-Hacking'}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl text-white">
            {featuredArticle.title}
          </h1>

          <p className="text-sm md:text-base leading-relaxed max-w-xl text-white/80">
            {featuredArticle.content.substring(0, 180) + '...'}
          </p>

          <Link
            href={`/articles/${featuredArticle.id || 1}`}
            onClick={() => {
              try { sessionStorage.setItem(`hp_article_${featuredArticle.id}`, JSON.stringify(featuredArticle)); } catch (_) {}
            }}
            className="bg-emerald-accent hover:bg-emerald-glow font-bold text-xs tracking-wider px-6 py-3.5 rounded-full transition-all duration-300 transform hover:scale-[1.03] cursor-pointer"
            style={{ color: '#ffffff' }}
          >
            EXPLORE THE GUIDE
          </Link>
        </div>

        {/* Decorative ring */}
        <div className="w-full md:w-1/3 flex justify-center items-center z-10">
          <div className="relative w-64 h-64 rounded-full border border-white/60 flex items-center justify-center bg-white/20 backdrop-blur-sm animate-[spin_120s_linear_infinite] shadow-xl">
            <div className="w-48 h-48 rounded-full border-2 border-emerald-600/90 flex items-center justify-center border-dashed">
              <div className="w-32 h-32 rounded-full bg-emerald-600/70 flex items-center justify-center blur-[1px]">
                <div className="w-16 h-16 rounded-full bg-emerald-800 shadow-[0_0_15px_rgba(5,150,105,0.8)]" />
              </div>
            </div>
            <span className="absolute top-4 w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="absolute right-4 w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="absolute bottom-4 w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="absolute left-4 w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
          </div>
        </div>
      </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-forest-border pb-4">
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`text-[10px] font-bold tracking-widest px-4 py-2.5 rounded-full transition-all duration-300 cursor-pointer backdrop-blur-md ${
                category === cat
                  ? 'bg-emerald-accent font-extrabold shadow-[0_0_14px_rgba(16,185,129,0.25)] border-emerald-accent text-white'
                  : 'bg-white/70 border border-white/50 text-forest-dark hover:border-emerald-accent/40 hover:text-emerald-accent hover:bg-white/90'
              }`}
              style={category === cat ? { color: '#ffffff' } : {}}
            >
              {cat}
            </button>
          ))}
        </div>
        <button className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-forest-dark border border-white/50 px-4 py-2.5 rounded-full hover:text-emerald-accent hover:border-emerald-accent/40 transition-all cursor-pointer bg-white/70 backdrop-blur-md">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          FILTERS
        </button>
      </div>

      {/* Articles Grid */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Premium Insights</span>
            <h2 className="text-xl font-bold tracking-tight mt-1 text-white">High Performance Protocol</h2>
          </div>
          <span className="text-xs text-muted-green hover:text-emerald-accent cursor-pointer transition-colors">See All →</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glaze-card min-h-[320px] animate-pulse bg-forest-panel/60" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-white/40 rounded-2xl text-white/80 bg-white/10 backdrop-blur-md">
            No health protocols match your search query. Try another term.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.filter(a => !a.isFeatured || category !== 'ALL TOPICS').map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.id}`}
                onClick={() => {
                  try { sessionStorage.setItem(`hp_article_${article.id}`, JSON.stringify(article)); } catch (_) {}
                }}
                className="bg-white/90 backdrop-blur-md border border-white/40 shadow-xl rounded-[1.5rem] flex flex-col group h-full overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:border-emerald-accent/50"
              >
                {/* Image panel */}
                <div className="h-44 relative bg-forest-panel overflow-hidden rounded-t-2xl">
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/20 to-transparent z-10" />

                  {/* Fallback: category letter */}
                  <div className="absolute inset-0 bg-gradient-to-br from-forest-panel via-white to-forest-dark/5 flex items-center justify-center z-0">
                    <span className="text-8xl font-black opacity-[0.07] text-emerald-accent select-none">
                      {article.category?.charAt(0) ?? 'H'}
                    </span>
                  </div>

                  {/* Article image */}
                  {article.imageUrl && (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="absolute inset-0 w-full h-full object-cover z-20"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}

                  {/* Read time badge */}
                  <div className="absolute top-4 left-4 z-40 bg-white/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[9px] font-bold tracking-widest text-emerald-accent uppercase border border-forest-border/50">
                    {article.readTime}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-grow flex flex-col justify-between gap-4 z-20">
                  <div className="flex flex-col gap-2.5">
                    <CategoryBadge category={article.category} />
                    <h3 className="text-base font-bold group-hover:text-emerald-accent transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-xs text-muted-green leading-relaxed line-clamp-3">
                      {article.content}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 border-t border-forest-border/40 pt-4 mt-2">
                    <div className="w-6 h-6 rounded-full bg-emerald-accent/15 border border-emerald-accent/30 flex items-center justify-center text-[10px] text-emerald-accent font-bold">
                      {article.authorName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold">{article.authorName}</span>
                      <span className="text-[8px] text-muted-green/60 tracking-wider font-medium">{article.authorTitle || 'Expert Contributor'}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Hot in the Community */}
      <div className="flex flex-col gap-6 mt-6">
        <div>
          <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Pulse Check</span>
          <h2 className="text-xl font-bold tracking-tight mt-1 text-white">Hot in the Community</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Large Card: HRV */}
          <div className="lg:col-span-2 rounded-[2rem] border border-white/40 bg-white/90 backdrop-blur-md p-8 flex flex-col md:flex-row gap-6 items-center shadow-xl">
            <div className="flex-1 flex flex-col items-start gap-4">
              <span className="bg-red-50 border border-red-200 text-red-500 text-[8px] font-bold tracking-widest px-2.5 py-1 rounded-full uppercase">
                Top Story
              </span>
              <h3 className="text-2xl font-bold leading-tight">
                The Zen of 10ms Heart Rate Variability
              </h3>
              <p className="text-xs text-muted-green leading-relaxed">
                How top bio-hackers are utilizing timed breathing exercises and HRV meditation to increase nervous system stability, doubling their recovery speeds within 30 days.
              </p>
              <Link
                href="/articles/4"
                className="text-xs text-emerald-accent hover:text-emerald-glow font-bold tracking-wider transition-colors"
              >
                READ PROTOCOL →
              </Link>
            </div>
            {/* Visual HRV wave */}
            <div className="w-full md:w-2/5 h-36 flex items-center justify-center border border-forest-border rounded-xl bg-forest-panel/40 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <svg className="w-full h-16 text-emerald-accent" fill="none" stroke="currentColor" viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path strokeWidth="1.5" d="M0 15 h30 l3 -8 l3 16 l2 -18 l2 20 l3 -10 h30" />
                </svg>
              </div>
              <div className="z-10 text-center">
                <span className="text-[10px] text-muted-green uppercase tracking-widest font-semibold block mb-1">HRV Baseline</span>
                <span className="text-3xl font-extrabold text-glow" style={{ color: '#059669' }}>78<span className="text-xs text-emerald-accent"> ms</span></span>
              </div>
            </div>
          </div>

          {/* Right Column Stack */}
          <div className="flex flex-col gap-4">
            {/* Panel 1: Morning Hydration */}
            <div className="rounded-[1.5rem] border border-white/40 bg-white/90 backdrop-blur-md p-5 flex items-center justify-between gap-4 shadow-md transition-all hover:-translate-y-1 hover:shadow-lg hover:border-emerald-accent/40">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-50 flex items-center justify-center border border-cyan-200">
                  {/* Water drop SVG */}
                  <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C12 2 4 10.5 4 15a8 8 0 0016 0c0-4.5-8-13-8-13z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold">Morning Hydration Stack</h4>
                  <span className="text-[9px] text-muted-green tracking-wide">42k people discussing</span>
                </div>
              </div>
              <div className="w-16 bg-forest-border/50 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-accent h-full w-4/5 rounded-full" />
              </div>
            </div>

            {/* Panel 2: Bio-Feedback Groups */}
            <div className="rounded-[1.5rem] border border-white/40 bg-white/90 backdrop-blur-md p-5 flex items-center justify-between gap-4 shadow-md transition-all hover:-translate-y-1 hover:shadow-lg hover:border-emerald-accent/40">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center border border-violet-200">
                  <svg className="w-5 h-5 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold">Bio-Feedback Groups</h4>
                  <span className="text-[9px] text-muted-green tracking-wide">Active discussions</span>
                </div>
              </div>
              <div className="flex -space-x-2">
                <div className="w-5 h-5 rounded-full bg-emerald-accent border-2 border-white text-[8px] flex items-center justify-center keep-white font-extrabold" style={{ color: '#ffffff' }}>J</div>
                <div className="w-5 h-5 rounded-full bg-blue-400  border-2 border-white text-[8px] flex items-center justify-center keep-white font-extrabold" style={{ color: '#ffffff' }}>M</div>
                <div className="w-5 h-5 rounded-full bg-purple-400 border-2 border-white text-[8px] flex items-center justify-center keep-white font-extrabold" style={{ color: '#ffffff' }}>S</div>
                <div className="w-5 h-5 rounded-full bg-forest-border border-2 border-white text-[8px] flex items-center justify-center text-muted-green font-bold">+12</div>
              </div>
            </div>

            {/* Panel 3: Peak Recovery */}
            <div className="rounded-[1.5rem] border border-white/40 bg-white/90 backdrop-blur-md p-5 flex items-center justify-between gap-4 shadow-md transition-all hover:-translate-y-1 hover:shadow-lg hover:border-emerald-accent/40">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center border border-orange-200">
                  <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold">Peak Recovery</h4>
                  <span className="text-[9px] text-emerald-accent tracking-wider font-semibold">98% OPTIMIZED TODAY</span>
                </div>
              </div>
              <span className="text-emerald-accent font-extrabold text-xs">+4.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
