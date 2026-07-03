'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen relative flex flex-col">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/30 z-0" />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto py-24">
        
        <span className="text-[10px] md:text-xs font-extrabold tracking-[0.2em] text-emerald-accent uppercase mb-4 px-4 py-1.5 rounded-full border border-emerald-accent/30 bg-white/10 backdrop-blur-md shadow-sm">
          Welcome to HealthPulse
        </span>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 text-white">
          Precision <span className="text-emerald-accent">Bio-Hacking</span><br />
          For High Performers
        </h1>

        <p className="text-base md:text-lg text-white/80 max-w-2xl leading-relaxed mb-10">
          Your centralized ecosystem for evidence-based longevity, metabolism optimization, 
          and cognitive enhancement. Connect with experts, track your vital metrics, 
          and discover protocols that actually work.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link 
            href="/discover"
            className="px-8 py-4 bg-emerald-accent hover:bg-emerald-glow text-white font-extrabold text-sm tracking-widest rounded-full transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 w-full sm:w-auto"
          >
            START EXPLORING
          </Link>
          <Link 
            href="/login"
            className="px-8 py-4 bg-white hover:bg-forest-panel text-emerald-accent font-extrabold text-sm tracking-widest rounded-full border border-emerald-accent/20 transition-all shadow-sm w-full sm:w-auto"
          >
            LOG IN / SIGN UP
          </Link>
        </div>

      </div>

      {/* Feature highlight row at the bottom */}
      <div className="relative z-10 w-full bg-white/10 backdrop-blur-xl border-t border-white/20 py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex flex-col gap-2 items-center md:items-start">
            <div className="w-10 h-10 rounded-full bg-emerald-accent/20 flex items-center justify-center text-emerald-accent mb-2 border border-emerald-accent/30">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
            </div>
            <h3 className="text-sm font-bold text-white">Curated Discoveries</h3>
            <p className="text-xs text-white/70 leading-relaxed">Read cutting-edge articles and research curated by top health experts.</p>
          </div>
          <div className="flex flex-col gap-2 items-center md:items-start">
            <div className="w-10 h-10 rounded-full bg-emerald-accent/20 flex items-center justify-center text-emerald-accent mb-2 border border-emerald-accent/30">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            </div>
            <h3 className="text-sm font-bold text-white">Premium Community</h3>
            <p className="text-xs text-white/70 leading-relaxed">Join a network of individuals dedicated to pushing human potential.</p>
          </div>
          <div className="flex flex-col gap-2 items-center md:items-start">
            <div className="w-10 h-10 rounded-full bg-emerald-accent/20 flex items-center justify-center text-emerald-accent mb-2 border border-emerald-accent/30">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
            </div>
            <h3 className="text-sm font-bold text-white">Biometric Dashboard</h3>
            <p className="text-xs text-white/70 leading-relaxed">Sync your wearables and track your physiological data in real-time.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
