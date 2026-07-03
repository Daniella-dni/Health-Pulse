'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { apiFetch } from '@/utils/api';

// Demo accounts info (for helper panel)
const DEMO_ACCOUNTS = [
  { name: 'Sarah Chen', email: 'sarah@healthpulse.com',       role: 'User',   password: 'password123' },
  { name: 'Dr. Elena Vance', email: 'elena.vance@healthpulse.com', role: 'Expert', password: 'password123' },
  { name: 'System Admin', email: 'admin@healthpulse.com', role: 'Admin', password: 'admin123' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, isGuest, loading } = useUser();

  const [tab, setTab]               = useState<'login' | 'signup'>('login');
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [name, setName]             = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (!loading && !isGuest) {
      router.push('/dashboard');
    }
  }, [loading, isGuest, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setSuccess('Account created! Please log in.');
      setTab('login');
      setEmail(email);
      setPassword('');
      setName('');
      setConfirmPw('');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. The email may already be in use.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setTab('login');
  };

  if (loading) return null;

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-16">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/40 backdrop-blur-[2px] z-0" />

      <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-8 items-start relative z-10">

        {/* ── Left: Login / Signup card ── */}
        <div className="flex-1 w-full">
          <div className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-[1.5rem] p-8 md:p-10 shadow-2xl">
            {/* Brand */}
            <Link href="/" className="text-2xl font-bold tracking-wider block mb-8">
              Health<span className="text-emerald-accent">Pulse</span>
            </Link>

            {/* Tab switcher */}
            <div className="flex border border-forest-border rounded-xl p-1 mb-8 bg-forest-panel/60">
              <button
                id="tab-login"
                onClick={() => { setTab('login'); setError(''); }}
                className={`flex-1 text-xs font-bold tracking-widest py-2.5 rounded-lg transition-all cursor-pointer ${
                  tab === 'login'
                    ? 'bg-white text-emerald-accent shadow-sm border border-forest-border'
                    : 'text-muted-green hover:text-foreground'
                }`}
              >
                LOG IN
              </button>
              <button
                id="tab-signup"
                onClick={() => { setTab('signup'); setError(''); }}
                className={`flex-1 text-xs font-bold tracking-widest py-2.5 rounded-lg transition-all cursor-pointer ${
                  tab === 'signup'
                    ? 'bg-white text-emerald-accent shadow-sm border border-forest-border'
                    : 'text-muted-green hover:text-foreground'
                }`}
              >
                SIGN UP
              </button>
            </div>

            {/* Error / Success messages */}
            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                {success}
              </div>
            )}

            {/* ── Login Form ── */}
            {tab === 'login' && (
              <form id="form-login" onSubmit={handleLogin} className="flex flex-col gap-5">
                <div>
                  <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="input-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@healthpulse.com"
                    className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                    Password
                  </label>
                  <input
                    id="input-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                  />
                </div>

                <button
                  id="btn-login"
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-accent hover:bg-emerald-glow text-white font-extrabold text-xs tracking-widest py-4 rounded-xl transition-all cursor-pointer disabled:opacity-50 mt-1 keep-white"
                  style={{ color: '#ffffff' }}
                >
                  {submitting ? 'LOGGING IN...' : 'LOG IN TO HEALTHPULSE'}
                </button>
              </form>
            )}

            {/* ── Signup Form ── */}
            {tab === 'signup' && (
              <form id="form-signup" onSubmit={handleSignup} className="flex flex-col gap-5">
                <div>
                  <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="input-email-signup"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                      Password
                    </label>
                    <input
                      id="input-password-signup"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-white/80 font-semibold uppercase tracking-wider block mb-1.5">
                      Confirm
                    </label>
                    <input
                      id="input-confirm-pw"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPw}
                      onChange={e => setConfirmPw(e.target.value)}
                      placeholder="••••••••"
                      className="w-full border border-forest-border bg-white text-sm rounded-xl px-4 py-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50"
                    />
                  </div>
                </div>

                <button
                  id="btn-signup"
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-accent hover:bg-emerald-glow font-extrabold text-xs tracking-widest py-4 rounded-xl transition-all cursor-pointer disabled:opacity-50 mt-1 keep-white"
                  style={{ color: '#ffffff' }}
                >
                  {submitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* ── Right: Demo accounts panel ── */}
        <div className="lg:w-80 w-full flex flex-col gap-4">
          <div className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-[1.5rem] p-6 shadow-xl text-white">
            <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Quick Access</span>
            <h3 className="text-base font-bold mt-1 mb-4">Demo Accounts</h3>
            <p className="text-xs text-white/70 mb-5 leading-relaxed">
              Click any account below to auto-fill the login form.
            </p>
            <div className="flex flex-col gap-3">
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  id={`demo-${acc.email.split('@')[0]}`}
                  onClick={() => fillDemo(acc)}
                  className="flex items-center gap-3 w-full text-left p-3 rounded-xl border border-forest-border hover:border-emerald-accent/50 hover:bg-emerald-accent/5 transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-accent/40 border border-emerald-accent/60 flex items-center justify-center text-white font-extrabold text-sm shrink-0">
                    {acc.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate group-hover:text-emerald-accent transition-colors text-white">
                      {acc.name}
                    </p>
                    <p className="text-[10px] text-white/60 mt-0.5">{acc.role}</p>
                  </div>
                  <svg className="w-4 h-4 text-white/50 group-hover:text-white transition-colors shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
