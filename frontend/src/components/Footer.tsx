'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail]         = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="border-t border-forest-border bg-forest-panel px-8 py-16 text-muted-green">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Left Col */}
        <div className="md:col-span-1">
          <Link href="/" className="text-2xl font-bold tracking-wider block mb-4">
            Health<span className="text-emerald-accent">Pulse</span>
          </Link>
          <p className="text-xs text-muted-green leading-relaxed max-w-xs">
            Precision wellness ecosystem. Data-driven health for the modern individual.
          </p>
          <p className="text-[10px] text-muted-green/50 mt-8">
            &copy; {new Date().getFullYear()} HealthPulse. All rights reserved.
          </p>
        </div>

        {/* Mid Col 1 */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-foreground mb-4">EXPLORE</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link href="/"         className="hover:text-emerald-accent transition-colors">Research</Link></li>
            <li><Link href="/community" className="hover:text-emerald-accent transition-colors">Community</Link></li>
            <li><Link href="/"         className="hover:text-emerald-accent transition-colors">Protocols</Link></li>
          </ul>
        </div>

        {/* Mid Col 2 */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-foreground mb-4">SUPPORT</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link href="/" className="hover:text-emerald-accent transition-colors">Help Center</Link></li>
            <li><Link href="/" className="hover:text-emerald-accent transition-colors">Privacy Policy</Link></li>
            <li><Link href="/" className="hover:text-emerald-accent transition-colors">Terms of Service</Link></li>
          </ul>
        </div>

        {/* Right Col - Newsletter */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-foreground mb-4">JOIN THE ALPHA</h4>
          <p className="text-xs text-muted-green mb-4">Get the latest bio-hacking data straight to your inbox.</p>
          {subscribed ? (
            <p className="text-xs text-emerald-accent font-semibold">Welcome to the Alpha list!</p>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm">
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white border border-forest-border text-sm rounded-lg focus:ring-1 focus:ring-emerald-accent focus:border-emerald-accent block w-full p-2.5 outline-none placeholder:text-muted-green/50"
              />
              <button
                type="submit"
                className="bg-emerald-accent hover:bg-emerald-glow font-bold text-xs px-4 py-2.5 rounded-lg transition-all cursor-pointer keep-white"
                style={{ color: '#ffffff' }}
              >
                Submit
              </button>
            </form>
          )}
        </div>
      </div>
    </footer>
  );
}
