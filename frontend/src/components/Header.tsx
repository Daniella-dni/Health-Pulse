'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { useState } from 'react';

export default function Header() {
  const pathname  = usePathname();
  const router    = useRouter();
  const { user, isGuest, logout } = useUser();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [];
  
  if (user?.role === 'ADMIN') {
    navItems.push({ label: 'COMMAND CENTER', href: '/admin' });
  } else {
    navItems.push({ label: 'DASHBOARD', href: '/dashboard' });
    navItems.push({ label: 'DISCOVER',  href: '/discover' });
    navItems.push({ label: 'COMMUNITY', href: '/community' });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-forest-dark/60 backdrop-blur-xl px-6 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-12">
        <Link href="/" className="text-2xl font-bold tracking-wider text-white">
          Health<span className="text-emerald-accent">Pulse</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === '/' && pathname === '/discover');
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`text-xs font-semibold tracking-widest transition-all duration-300 ${
                  isActive
                    ? 'text-emerald-accent border-b-2 border-emerald-accent pb-1'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {/* If logged in: show user info + logout */}
        {!isGuest && user ? (
          <>
            {/* Avatar + name */}
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline text-xs text-white/90 font-medium">{user.name}</span>
              <div className="relative w-8 h-8 rounded-full border border-white/20 overflow-hidden bg-white/10">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.name}`;
                  }}
                />
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-accent border border-white rounded-full" />
              </div>
            </div>

            {/* Logout */}
            <button
              id="btn-logout"
              onClick={handleLogout}
              className="text-xs font-bold tracking-wider text-white/80 hover:text-red-400 border border-white/20 hover:border-red-400/50 px-3 py-1.5 rounded-full transition-all cursor-pointer"
            >
              LOG OUT
            </button>
          </>
        ) : (
          /* Not logged in: show Login icon */
          <Link
            href="/login"
            id="btn-login-header"
            className="p-2 text-white/80 hover:text-emerald-accent border border-white/20 hover:border-emerald-accent/50 rounded-full transition-all duration-300 bg-white/10"
            title="Log In / Sign Up"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </Link>
        )}
      </div>
    </header>
  );
}
