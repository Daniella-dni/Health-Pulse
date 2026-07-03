'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/utils/api';

interface Article {
  id: number;
  title: string;
  content: string;
  body?: string;
  readTime: string;
  category: string;
  authorName: string;
  authorTitle?: string;
  imageUrl?: string;
  isFeatured?: boolean;
  source?: string;
  externalUrl?: string;
  publishedAt?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  LONGEVITY: 'text-emerald-accent bg-emerald-accent/10 border-emerald-accent/30',
  METABOLISM: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
  COGNITIVE: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
  RECOVERY: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
};

const CATEGORY_ICONS: Record<string, string> = {
  LONGEVITY: '🌿',
  METABOLISM: '🔬',
  COGNITIVE: '🧠',
  RECOVERY: '⚡',
};

function splitIntoParagraphs(text: string): string[] {
  if (!text) return [];
  // Split by double newlines or single newlines
  let paras = text.split(/\n{2,}/).map(p => p.replace(/\n/g, ' ').trim()).filter(p => p.length > 20);
  // If only one paragraph but long, split by sentence groups (~3 sentences each)
  if (paras.length <= 1 && text.length > 400) {
    const sentences = text.match(/[^.!?]+[.!?]+["']?\s*/g) || [text];
    const chunks: string[] = [];
    let chunk = '';
    for (const s of sentences) {
      chunk += s;
      if (chunk.length > 250) { chunks.push(chunk.trim()); chunk = ''; }
    }
    if (chunk.trim()) chunks.push(chunk.trim());
    return chunks.filter(c => c.length > 20);
  }
  return paras;
}

function formatDate(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return ''; }
}

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);

  useEffect(() => { loadArticle(); }, [id]);

  const loadArticle = async () => {
    setLoading(true);

    // 1. Check sessionStorage (set when clicking from Discover / Dashboard)
    try {
      const cached = sessionStorage.getItem(`hp_article_${id}`);
      if (cached) {
        const art = JSON.parse(cached) as Article;
        setArticle(art);
        setLoading(false);
        loadRelated(art.category, id);
        return;
      }
    } catch (_) {}

    // 2. Try backend (DB articles)
    try {
      const art = await apiFetch(`/articles/${id}`);
      setArticle(art);
      loadRelated(art.category, id);
    } catch (_) {
      setArticle(null);
    } finally {
      setLoading(false);
    }
  };

  const loadRelated = async (category: string, currentId: string) => {
    try {
      const all = await apiFetch(`/articles?category=${category}&search=health`);
      const others = (all as Article[]).filter(a => String(a.id) !== currentId).slice(0, 3);
      setRelatedArticles(others);
    } catch (_) {}
  };

  // ─── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen page-bg">
        <div className="max-w-4xl mx-auto px-6 py-16 flex flex-col gap-6 animate-pulse">
          <div className="h-5 w-32 bg-forest-panel rounded-full" />
          <div className="h-12 w-3/4 bg-forest-panel rounded-xl" />
          <div className="h-4 w-1/2 bg-forest-panel rounded-full" />
          <div className="h-64 bg-forest-panel rounded-2xl mt-4" />
          {[1,2,3,4,5].map(n => <div key={n} className="h-4 bg-forest-panel rounded-full" style={{width:`${60+n*7}%`}} />)}
        </div>
      </div>
    );
  }

  // ─── Not found ───────────────────────────────────────────────────────────────
  if (!article) {
    return (
      <div className="min-h-screen page-bg flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-6 px-6">
          <div className="w-20 h-20 rounded-full bg-white border border-forest-border flex items-center justify-center text-3xl shadow-sm">🔍</div>
          <div>
            <h1 className="text-2xl font-bold mb-2" style={{ color: '#0f2419' }}>Article Not Found</h1>
            <p className="text-sm text-muted-green max-w-sm">This article may have expired or is only available externally.</p>
          </div>
          <Link href="/discover" className="bg-emerald-accent hover:bg-emerald-glow text-white font-bold text-xs tracking-wider px-6 py-3 rounded-full transition-all">
            ← BACK TO DISCOVER
          </Link>
        </div>
      </div>
    );
  }

  // The full text to render: prefer `body` (full Guardian body), fallback to `content`
  const fullText = (article.body && article.body.length > article.content.length)
    ? article.body
    : article.content;

  const paragraphs = splitIntoParagraphs(fullText);
  const catColor = CATEGORY_COLORS[article.category?.toUpperCase() || ''] || 'text-muted-green bg-forest-panel border-forest-border';
  const catIcon = CATEGORY_ICONS[article.category?.toUpperCase() || ''] || '📄';
  const guardianUrl = article.externalUrl
    ? `https://www.theguardian.com/${article.externalUrl}`
    : null;

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/30 z-0" />
      <div className="relative z-10">

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <div className="relative min-h-[500px] flex items-center justify-center px-6 overflow-hidden">
        {/* Default forest green gradient fallback background */}
        <div className="absolute inset-0 hero-bg" />

        {/* Hero image (rendered absolute on top of fallback, handles loading errors) */}
        {article.imageUrl && (
          <div className="absolute inset-0 z-10" id="hero-img-container">
            <img 
              src={article.imageUrl} 
              alt="" 
              className="w-full h-full object-cover" 
              onError={e => { 
                const container = document.getElementById('hero-img-container');
                if (container) container.style.display = 'none';
              }}
            />
            {/* Subtle dark overlay for image visibility without hiding it */}
            <div className="absolute inset-0 bg-black/20" />
          </div>
        )}

        <div className="relative z-20 w-full max-w-3xl mx-auto mt-12 mb-12">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-10 md:p-14 rounded-[2.5rem] shadow-2xl flex flex-col items-center text-center">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[10px] text-muted-green font-bold tracking-widest uppercase mb-6">
              <Link href="/discover" className="hover:text-emerald-accent transition-colors">Discover</Link>
              <span className="opacity-40">›</span>
              <span className={`px-2 py-0.5 rounded-full border text-[9px] ${catColor}`}>{catIcon} {article.category}</span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-8 text-white">
              {article.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-green">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-accent/10 border border-emerald-accent/20 flex items-center justify-center text-emerald-accent font-extrabold">
                  {article.authorName.charAt(0)}
                </div>
                <div className="text-left">
                  <p className="font-semibold leading-none text-white">{article.authorName}</p>
                  <p className="text-[10px] text-muted-green mt-0.5">{article.authorTitle || 'Expert Contributor'}</p>
                </div>
              </div>
              {formatDate(article.publishedAt) && (
                <>
                  <span className="w-px h-4 bg-forest-border/60" />
                  <span className="text-muted-green/60 text-[11px]">{formatDate(article.publishedAt)}</span>
                </>
              )}
              <span className="w-px h-4 bg-forest-border/60" />
              <span className="flex items-center gap-1.5 text-[11px]">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {article.readTime} read
              </span>
              {article.source === 'guardian' && (
                <span className="text-[9px] font-bold text-muted-green/50 border border-forest-border/40 px-2.5 py-1 rounded-full">
                  via The Guardian
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body + Sidebar ─────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 py-12 mb-24 relative z-20">
        <div className="bg-white/95 backdrop-blur-md border border-white/40 rounded-[2.5rem] p-8 md:p-14 shadow-2xl flex flex-col lg:flex-row gap-12">

        {/* Main article body */}
        <article className="flex-1 min-w-0">

          {/* Lead paragraph */}
          {paragraphs.length > 0 && (
            <p className="text-lg font-medium leading-relaxed mb-6" style={{ color: '#0f2419' }}>
              {paragraphs[0]}
            </p>
          )}

          {/* Body paragraphs */}
          <div className="flex flex-col gap-5">
            {paragraphs.slice(1).map((para, i) => {
              // Insert a pull-quote after the 3rd paragraph
              if (i === 2 && paragraphs.length > 5) {
                return (
                  <div key={`group-${i}`} className="flex flex-col gap-5">
                    <p className="text-sm text-muted-green leading-relaxed">{para}</p>
                    <blockquote className="border-l-4 border-emerald-accent pl-6 py-1 my-2 bg-emerald-accent/5 rounded-r-lg">
                      <p className="text-base font-semibold leading-relaxed italic" style={{ color: '#0f2419' }}>
                        "{paragraphs[Math.floor(paragraphs.length * 0.6)]?.substring(0, 200)}..."
                      </p>
                    </blockquote>
                  </div>
                );
              }
              return (
                <p key={i} className="text-sm text-muted-green leading-relaxed">{para}</p>
              );
            })}
          </div>

          {/* If content is very short, show a note */}
          {paragraphs.length === 0 && (
            <p className="text-muted-green text-sm">No content available for this article.</p>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-forest-border/40">
            {['Health', 'Wellness', article.category.charAt(0) + article.category.slice(1).toLowerCase(), 'Bio-Hacking'].map(tag => (
              <span key={tag} className="text-[9px] font-bold tracking-wider px-3 py-1.5 rounded-full border border-forest-border text-muted-green hover:border-emerald-accent/40 hover:text-emerald-accent transition-all cursor-pointer">
                #{tag}
              </span>
            ))}
          </div>

          {/* Source attribution for Guardian */}
          {guardianUrl && (
            <div className="mt-6 flex items-center gap-3 text-[11px] text-muted-green/50">
              <span>Source:</span>
              <a href={guardianUrl} target="_blank" rel="noopener noreferrer"
                className="text-emerald-accent/70 hover:text-emerald-accent underline underline-offset-2 transition-colors">
                The Guardian ↗
              </a>
            </div>
          )}

          {/* Back */}
          <div className="mt-10">
            <button onClick={() => router.back()}
              className="flex items-center gap-2 text-xs font-bold text-muted-green hover:text-emerald-accent transition-colors cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
              </svg>
              BACK TO DISCOVER
            </button>
          </div>
        </article>

        {/* ── Sidebar ───────────────────────────────────────────────────────────── */}
        <aside className="w-full lg:w-68 shrink-0 flex flex-col gap-5">

          {/* Key Takeaways */}
          <div className="glaze-card p-6 flex flex-col gap-4 bg-white">
            <div>
              <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">Summary</span>
              <h3 className="text-sm font-bold mt-1" style={{ color: '#0f2419' }}>Key Takeaways</h3>
            </div>
            <ul className="flex flex-col gap-3">
              {['Evidence-based health and wellness insights', 'Practical steps to optimise your biometrics', 'Data-driven longevity strategies'].map((point, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-accent/15 border border-emerald-accent/30 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-emerald-accent text-[9px] font-extrabold">{i + 1}</span>
                  </div>
                  <p className="text-[11px] text-muted-green leading-relaxed">{point}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Article stats */}
          <div className="glaze-card p-6 flex flex-col gap-4 bg-white">
            <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">Article Info</span>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Read Time', value: article.readTime },
                { label: 'Category', value: article.category.charAt(0) + article.category.slice(1).toLowerCase() },
                { label: 'Source', value: article.source === 'guardian' ? 'Guardian' : 'HealthPulse' },
                { label: 'Level', value: 'Advanced' },
              ].map(s => (
                <div key={s.label} className="bg-forest-panel rounded-xl p-3 border border-forest-border">
                  <p className="text-[9px] text-muted-green tracking-wider">{s.label}</p>
                  <p className="text-xs font-bold mt-0.5" style={{ color: '#0f2419' }}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Related articles */}
          {relatedArticles.length > 0 && (
            <div className="glaze-card p-6 flex flex-col gap-4 bg-white">
              <div>
                <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">Related</span>
                <h3 className="text-sm font-bold mt-1" style={{ color: '#0f2419' }}>More Like This</h3>
              </div>
              <div className="flex flex-col gap-3">
                {relatedArticles.map(rel => (
                  <Link key={rel.id} href={`/articles/${rel.id}`}
                    onClick={() => { try { sessionStorage.setItem(`hp_article_${rel.id}`, JSON.stringify(rel)); } catch (_) {} }}
                    className="flex items-start gap-3 group">
                    
                    {/* Related article thumbnail wrapper */}
                    <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0 relative bg-emerald-accent/10 border border-emerald-accent/20">
                      {/* Fallback category icon inside wrapper */}
                      <div className="absolute inset-0 flex items-center justify-center text-lg z-0">
                        {CATEGORY_ICONS[rel.category?.toUpperCase()] || '📄'}
                      </div>
                      
                      {/* Thumbnail image on top */}
                      {rel.imageUrl && (
                        <img 
                          src={rel.imageUrl} 
                          alt="" 
                          className="absolute inset-0 w-full h-full object-cover z-10" 
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} 
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold group-hover:text-emerald-accent transition-colors leading-snug line-clamp-2" style={{ color: '#0f2419' }}>{rel.title}</p>
                      <p className="text-[9px] text-muted-green mt-0.5">{rel.readTime}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Dashboard CTA */}
          <div className="glaze-card p-6 flex flex-col gap-3 border border-emerald-accent/20 bg-emerald-accent/5">
            <span className="text-lg">🧬</span>
            <h3 className="text-sm font-bold" style={{ color: '#0f2419' }}>Track Your Progress</h3>
            <p className="text-[11px] text-muted-green leading-relaxed">Apply these insights and monitor your biometrics on your dashboard.</p>
            <Link href="/dashboard" className="w-full text-center bg-emerald-accent/10 hover:bg-emerald-accent/20 border border-emerald-accent/30 hover:border-emerald-accent text-emerald-accent font-bold text-[10px] py-2.5 rounded-full transition-all tracking-wider">
              GO TO DASHBOARD
            </Link>
          </div>
        </aside>
        </div>
      </div>

      </div>
    </div>
  );
}
