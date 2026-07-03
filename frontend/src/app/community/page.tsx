'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Post {
  id: number;
  author: string;
  avatar: string;
  role: string;
  time: string;
  category: string;
  title: string;
  excerpt: string;
  likes: number;
  replies: number;
  views: string;
  pinned?: boolean;
  liked?: boolean;
}

interface Member {
  name: string;
  avatar: string;
  role: string;
  score: number;
  streak: number;
}

const CATEGORIES = ['ALL', 'LONGEVITY', 'METABOLISM', 'COGNITIVE', 'RECOVERY', 'NUTRITION', 'PROTOCOLS'];

const MOCK_POSTS: Post[] = [
  {
    id: 2,
    author: 'Marcus Webb',
    avatar: 'MW',
    role: 'Elite Athlete · Recovery Expert',
    time: '4h ago',
    category: 'RECOVERY',
    title: 'Cold Plunge vs Contrast Therapy — A 6-Month Data Comparison',
    excerpt: 'I tested both protocols on 200+ sessions with continuous HRV monitoring. The results were not what the cold-plunge influencers would have you believe.',
    likes: 193,
    replies: 62,
    views: '8.9k',
    liked: false,
  },
  {
    id: 3,
    author: 'Priya Nair',
    avatar: 'PN',
    role: 'Nutritionist · Metabolic Coach',
    time: '6h ago',
    category: 'METABOLISM',
    title: 'Intermittent Fasting Windows and Cortisol — The Missing Link',
    excerpt: 'Most people are fasting at the wrong time for their chronotype. Here\'s how to align your eating window with your metabolic clock for 2x better fat oxidation.',
    likes: 156,
    replies: 38,
    views: '6.2k',
    liked: false,
  },
  {
    id: 4,
    author: 'James Okafor',
    avatar: 'JO',
    role: 'Neuroscientist · Cognitive Optimizer',
    time: '9h ago',
    category: 'COGNITIVE',
    title: 'The BDNF Stack I\'ve Used for 18 Months: Full Protocol',
    excerpt: 'Brain-derived neurotrophic factor is your brain\'s fertilizer. Here is the exact exercise, nutrition, and supplement stack that measurably increased my processing speed.',
    likes: 221,
    replies: 55,
    views: '9.7k',
    liked: false,
  },
  {
    id: 5,
    author: 'Lisa Tanaka',
    avatar: 'LT',
    role: 'Bio-Hacker · Sleep Specialist',
    time: '12h ago',
    category: 'PROTOCOLS',
    title: 'Sleep Chronotype Hacking: Moving from Bear to Lion in 6 Weeks',
    excerpt: 'I shifted my natural wake time from 8am to 5:30am using progressive light therapy and timed melatonin microdosing. Here\'s the week-by-week breakdown.',
    likes: 178,
    replies: 41,
    views: '7.3k',
    liked: false,
  },
  {
    id: 6,
    author: 'Raj Patel',
    avatar: 'RP',
    role: 'Certified Nutritionist',
    time: '1d ago',
    category: 'NUTRITION',
    title: 'Why Your Protein Timing Is Killing Your Recovery (And How To Fix It)',
    excerpt: 'The anabolic window is real, but it\'s 6 hours wide — not 30 minutes. Here\'s the leucine threshold approach that elite coaches are quietly switching to.',
    likes: 134,
    replies: 29,
    views: '5.1k',
    liked: false,
  },
];

const TOP_MEMBERS: Member[] = [
  { name: 'Marcus Webb', avatar: 'MW', role: 'Recovery Coach', score: 2193, streak: 31 },
  { name: 'Priya Nair', avatar: 'PN', role: 'Metabolic Coach', score: 1876, streak: 28 },
  { name: 'James Okafor', avatar: 'JO', role: 'Neuroscientist', score: 1654, streak: 22 },
  { name: 'Lisa Tanaka', avatar: 'LT', role: 'Sleep Specialist', score: 1421, streak: 19 },
];

const AVATAR_COLORS: Record<string, string> = {
  MW: '#3b82f6', PN: '#f97316',
  JO: '#8b5cf6', LT: '#06b6d4', RP: '#ec4899',
};

function Avatar({ initials, size = 'md' }: { initials: string; size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'sm' ? 'w-7 h-7 text-[9px]' : size === 'lg' ? 'w-12 h-12 text-sm' : 'w-9 h-9 text-xs';
  const bg = AVATAR_COLORS[initials] || '#10b981';
  return (
    <div
      className={`${dims} rounded-full flex items-center justify-center font-extrabold text-white shrink-0`}
      style={{ background: `linear-gradient(135deg, ${bg}, ${bg}99)`, border: `1.5px solid ${bg}50` }}
    >
      {initials}
    </div>
  );
}

function CategoryBadge({ cat }: { cat: string }) {
  const colors: Record<string, string> = {
    LONGEVITY: 'text-emerald-accent bg-emerald-accent/10 border-emerald-accent/20',
    RECOVERY: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    METABOLISM: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    COGNITIVE: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    NUTRITION: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    PROTOCOLS: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  };
  return (
    <span className={`text-[8px] font-extrabold tracking-widest px-2 py-0.5 rounded-full border uppercase ${colors[cat] || 'text-muted-green bg-forest-panel border-forest-border'}`}>
      {cat}
    </span>
  );
}

export default function Community() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [newPostCat, setNewPostCat] = useState('LONGEVITY');
  const [showCompose, setShowCompose] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadPosts() {
      try {
        setLoading(true);
        // Fetch real articles from the backend API
        const data = await fetch('http://localhost:3001/api/articles').then(res => res.json());
        
        // Map backend Article schema to the Community Post schema
        const mapped = data.map((art: any) => ({
          id: art.id,
          author: art.authorName || 'The Guardian',
          avatar: art.authorName ? art.authorName.substring(0, 2).toUpperCase() : 'TG',
          role: art.authorTitle || 'Contributor',
          time: art.readTime || '5 min',
          category: art.category,
          title: art.title,
          excerpt: art.content || art.body?.substring(0, 150) || '',
          likes: Math.floor(Math.random() * 200) + 10,
          replies: Math.floor(Math.random() * 50) + 5,
          views: (Math.floor(Math.random() * 90) + 10) / 10 + 'k',
          liked: false,
        }));
        setPosts(mapped);
      } catch (err) {
        console.error('Failed to load posts', err);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  const filtered = posts.filter(p => {
    const matchCat = activeCategory === 'ALL' || p.category === activeCategory;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleLike = (id: number) => {
    setPosts(prev => prev.map(p =>
      p.id === id ? { ...p, likes: p.liked ? p.likes - 1 : p.likes + 1, liked: !p.liked } : p
    ));
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim()) return;
    const newPost: Post = {
      id: Date.now(),
      author: 'You',
      avatar: 'YO',
      role: 'Community Member',
      time: 'Just now',
      category: newPostCat,
      title: newPostTitle,
      excerpt: newPostBody || 'No description provided.',
      likes: 0,
      replies: 0,
      views: '0',
      liked: false,
    };
    setPosts(prev => [newPost, ...prev]);
    setNewPostTitle('');
    setNewPostBody('');
    setShowCompose(false);
  };

  const communityStats = [
    { label: 'Active Members', value: '24.8k' },
    { label: 'Discussions', value: '142k' },
    { label: 'Protocols Shared', value: '8.3k' },
    { label: 'Countries', value: '94' },
  ];

  return (
    <div className="min-h-screen relative pb-20">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/30 z-0" />

      <div className="relative z-10">
      {/* ─── Hero ──────────────────────────────────────── */}
      <div className="bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-md px-6 md:px-10 py-14 md:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="text-[10px] font-extrabold tracking-widest uppercase" style={{ color: '#059669' }}>HealthPulse Network</span>
              <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mt-2 text-white">
                The Premium<br /><span className="text-emerald-accent">Community Hub</span>
              </h1>
              <p className="text-sm mt-3 max-w-md leading-relaxed text-muted-green">
                Connect with bio-hackers, researchers, and longevity experts. Share protocols, track progress, and optimize together.
              </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {communityStats.map(s => (
                <div key={s.label} className="bg-white/10 backdrop-blur-md rounded-2xl px-4 py-3 flex flex-col items-center text-center gap-1 border border-white/20">
                  <span className="text-lg font-extrabold leading-none text-white">{s.value}</span>
                  <span className="text-[9px] text-white/70 tracking-wider">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 flex flex-col lg:flex-row gap-8">

        {/* ─── Main Feed ──────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Category filters */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-[9px] font-extrabold tracking-widest px-3.5 py-2 rounded-full transition-all duration-300 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-emerald-accent shadow-[0_0_12px_rgba(5,150,105,0.25)]'
                      : 'bg-white border border-forest-border text-muted-green hover:text-emerald-accent hover:border-emerald-accent/40'
                  }`}
                  style={activeCategory === cat ? { color: '#ffffff' } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search + Compose */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search discussions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="bg-forest-panel border border-forest-border text-white placeholder-muted-green/50 text-xs rounded-full py-2 pl-8 pr-4 outline-none focus:border-emerald-accent focus:ring-1 focus:ring-emerald-accent transition-all w-48"
                />
                <svg className="absolute left-2.5 top-2 w-3.5 h-3.5 text-muted-green/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                onClick={() => setShowCompose(v => !v)}
                className="bg-emerald-accent hover:bg-emerald-glow text-forest-dark font-extrabold text-[10px] tracking-wider px-4 py-2.5 rounded-full transition-all duration-300 cursor-pointer whitespace-nowrap"
              >
                + NEW POST
              </button>
            </div>
          </div>

          {/* Compose Box */}
          {showCompose && (
            <form onSubmit={handlePost} className="glaze-card p-6 flex flex-col gap-4 border border-emerald-accent/30">
              <h3 className="text-sm font-bold text-white">Create a Discussion</h3>
              <input
                type="text"
                placeholder="Discussion title..."
                value={newPostTitle}
                onChange={e => setNewPostTitle(e.target.value)}
                required
                className="bg-forest-panel/60 border border-forest-border text-white placeholder-muted-green/50 text-sm rounded-xl py-3 px-4 outline-none focus:border-emerald-accent transition-all"
              />
              <textarea
                placeholder="Share your insights, protocol, or question..."
                value={newPostBody}
                onChange={e => setNewPostBody(e.target.value)}
                rows={3}
                className="bg-forest-panel/60 border border-forest-border text-white placeholder-muted-green/50 text-sm rounded-xl py-3 px-4 outline-none focus:border-emerald-accent transition-all resize-none"
              />
              <div className="flex items-center justify-between gap-4">
                <select
                  value={newPostCat}
                  onChange={e => setNewPostCat(e.target.value)}
                  className="bg-forest-panel border border-forest-border text-white text-xs rounded-xl py-2.5 px-3 outline-none focus:border-emerald-accent cursor-pointer"
                >
                  {CATEGORIES.filter(c => c !== 'ALL').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowCompose(false)}
                    className="text-xs text-muted-green hover:text-emerald-accent transition-colors cursor-pointer px-4 py-2.5">
                    Cancel
                  </button>
                  <button type="submit"
                    className="bg-emerald-accent hover:bg-emerald-glow text-forest-dark font-extrabold text-xs px-6 py-2.5 rounded-full transition-all cursor-pointer">
                    POST
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Posts */}
          <div className="flex flex-col gap-4">
            {filtered.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-forest-border rounded-2xl text-muted-green">
                No discussions found. Be the first to post!
              </div>
            ) : (
              filtered.map(post => (
                <div key={post.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[1.5rem] p-6 flex flex-col gap-4 group hover:-translate-y-1 hover:border-emerald-accent/40 transition-all shadow-xl">
                  {post.pinned && (
                    <div className="flex items-center gap-1.5 text-[9px] text-emerald-accent font-extrabold tracking-widest">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
                      PINNED
                    </div>
                  )}

                  <div className="flex items-start gap-4">
                    <Avatar initials={post.avatar} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-white">{post.author}</span>
                        <span className="text-[9px] text-muted-green/60">·</span>
                        <span className="text-[9px] text-muted-green/60">{post.role}</span>
                        <span className="text-[9px] text-muted-green/60">·</span>
                        <span className="text-[9px] text-muted-green/60">{post.time}</span>
                        <CategoryBadge cat={post.category} />
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-emerald-accent transition-colors leading-snug cursor-pointer">
                        {post.title}
                      </h3>
                      <p className="text-xs text-muted-green leading-relaxed mt-2 line-clamp-2">{post.excerpt}</p>
                    </div>
                  </div>

                  {/* Engagement bar */}
                  <div className="flex items-center gap-5 border-t border-forest-border/40 pt-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1.5 text-[10px] font-bold transition-all cursor-pointer ${
                        post.liked ? 'text-emerald-accent' : 'text-muted-green hover:text-emerald-accent'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      {post.likes}
                    </button>
                    <button className="flex items-center gap-1.5 text-[10px] font-bold text-muted-green hover:text-emerald-accent transition-all cursor-pointer">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      {post.replies} replies
                    </button>
                    <span className="flex items-center gap-1.5 text-[10px] text-muted-green/60">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {post.views} views
                    </span>
                    <button className="ml-auto text-[10px] font-bold text-emerald-accent hover:text-emerald-glow transition-colors cursor-pointer tracking-wider">
                      READ MORE →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ─── Right Sidebar ──────────────────────────── */}
        <div className="w-full lg:w-72 shrink-0 flex flex-col gap-6">

          {/* Top Members */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[1.5rem] p-6 flex flex-col gap-4">
            <div>
              <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">Leaderboard</span>
              <h3 className="text-sm font-bold text-white mt-1">Top Contributors</h3>
            </div>
            <div className="flex flex-col gap-3">
              {TOP_MEMBERS.map((m, i) => (
                <div key={m.name} className="flex items-center gap-3">
                  <span className={`text-[10px] font-extrabold w-4 text-center ${
                    i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-muted-green/50'
                  }`}>{i + 1}</span>
                  <Avatar initials={m.avatar} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white leading-none truncate">{m.name}</p>
                    <p className="text-[9px] text-muted-green/60 mt-0.5 truncate">{m.role}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-extrabold text-emerald-accent">{m.score.toLocaleString()}</p>
                    <p className="text-[9px] text-muted-green/60">{m.streak}d streak</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trending Topics */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[1.5rem] p-6 flex flex-col gap-4">
            <div>
              <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">Hot Right Now</span>
              <h3 className="text-sm font-bold text-white mt-1">Trending Topics</h3>
            </div>
            <div className="flex flex-col gap-2">
              {[
                { tag: '#CircadianRhythm', count: '2.4k posts' },
                { tag: '#ColdTherapy', count: '1.8k posts' },
                { tag: '#HRVOptimization', count: '1.6k posts' },
                { tag: '#LongevityStack', count: '1.2k posts' },
                { tag: '#MitochondrialHealth', count: '980 posts' },
                { tag: '#IntermittentFasting', count: '876 posts' },
              ].map(t => (
                <button key={t.tag} className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-forest-border/40 hover:border-emerald-accent/30 hover:bg-emerald-accent/5 transition-all cursor-pointer group">
                  <span className="text-xs font-bold text-emerald-accent group-hover:text-emerald-glow transition-colors">{t.tag}</span>
                  <span className="text-[9px] text-muted-green/60">{t.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Weekly Challenge */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[1.5rem] p-6 flex flex-col gap-4"
            style={{ background: 'linear-gradient(135deg, rgba(5,150,105,0.15) 0%, rgba(255,255,255,0.05) 100%)' }}>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-accent/15 border border-emerald-accent/30 flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">This Week</span>
                <h3 className="text-sm font-bold text-white">Community Challenge</h3>
              </div>
            </div>
            <p className="text-xs text-muted-green leading-relaxed">
              <span className="font-semibold text-white">7-Day HRV Baseline:</span> Track your HRV every morning for 7 days and share your results. Best improvement wins.
            </p>
            <div className="flex items-center justify-between text-[10px] text-muted-green/70">
              <span>1,284 participants</span>
              <span>5 days left</span>
            </div>
            <div className="h-1.5 bg-forest-border/60 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-accent to-emerald-glow rounded-full" style={{ width: '72%' }} />
            </div>
            <button className="w-full bg-emerald-accent/10 hover:bg-emerald-accent/20 border border-emerald-accent/30 hover:border-emerald-accent text-emerald-accent font-bold text-xs py-2.5 rounded-full transition-all cursor-pointer tracking-wider">
              JOIN CHALLENGE
            </button>
          </div>

          {/* Quick Links */}
          <div className="glaze-card p-6 flex flex-col gap-3">
            <h3 className="text-sm font-bold" style={{ color: '#0f2419' }}>Explore More</h3>
            {[
              { label: 'Research Library', href: '/' },
              { label: 'My Dashboard',     href: '/dashboard' },
              { label: 'Protocol Builder', href: '#' },
              { label: 'Expert Q&A',       href: '#' },
            ].map(link => (
              <Link key={link.label} href={link.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-forest-border/40 hover:border-emerald-accent/30 hover:bg-emerald-accent/5 transition-all group">
                <span className="text-xs font-semibold text-muted-green group-hover:text-emerald-accent transition-colors">{link.label}</span>
                <svg className="w-3.5 h-3.5 text-muted-green/40 group-hover:text-emerald-accent ml-auto transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>

        </div>
      </div>
      </div>
    </div>
  );
}
