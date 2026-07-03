'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch } from '@/utils/api';

interface Biometric {
  id: number;
  sleepQuality: number;
  hrvVariability: number;
  vo2Max: number;
  recoveryScore: number;
  recordedDate: string;
}

interface Article {
  id: number;
  title: string;
  category: string;
  readTime: string;
  authorName: string;
  publishedAt?: string;
}

function formatRelativeDate(iso?: string): string {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch { return ''; }
}

// Circular progress ring
function MetricRing({
  value,
  max,
  label,
  unit,
  color = '#059669',
  size = 120,
}: {
  value: number;
  max: number;
  label: string;
  unit: string;
  color?: string;
  size?: number;
}) {
  const radius = 44;
  const circ   = 2 * Math.PI * radius;
  const pct    = Math.min(1, value / max);
  const offset = circ * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
          {/* Track */}
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(195,221,208,0.6)" strokeWidth="8" />
          {/* Progress */}
          <circle
            cx="50" cy="50" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 6px ${color}50)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold leading-none" style={{ color: '#0f2419' }}>{value}</span>
          <span className="text-[10px] text-muted-green font-medium">{unit}</span>
        </div>
      </div>
      <span className="text-[10px] font-bold tracking-widest text-muted-green uppercase text-center">{label}</span>
    </div>
  );
}

// Sparkline SVG chart
function Sparkline({ data, color = '#059669' }: { data: number[]; color?: string }) {
  if (!data.length) return null;
  const w = 200, h = 60, pad = 4;
  const min   = Math.min(...data);
  const max   = Math.max(...data);
  const range = max - min || 1;
  const pts   = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  });
  const pathD = `M ${pts.join(' L ')}`;
  const areaD = `M ${pts[0]} L ${pts.join(' L ')} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full">
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#sg-${color.replace('#', '')})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 3px ${color}50)` }} />
      {pts.length > 0 && (() => {
        const last = pts[pts.length - 1].split(',');
        return <circle cx={last[0]} cy={last[1]} r="3" fill={color} />;
      })()}
    </svg>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface ActivityGoal {
  id: number;
  activityType: string;
  targetValue: number;
  timeframe: string;
}

interface ActivityLog {
  id: number;
  activityType: string;
  duration: number;
  metricValue: number;
  extraInfo: string | null;
  notes: string | null;
  createdAt: string;
}

// SVG icons for activity types
function ActivityIcon({ type, size = 20 }: { type: string; size?: number }) {
  const s = size;
  if (type === 'RUNNING') return (
    <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M13 5a2 2 0 11-4 0 2 2 0 014 0zM9 9l-2 7h2l1-3 2 2v4h2v-5l-2-2 1-3a5 5 0 003 2v-2a3 3 0 01-2-1L14 7a2 2 0 00-2-1h-1a2 2 0 00-2 1L9 9z" />
    </svg>
  );
  if (type === 'STRENGTH') return (
    <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M4 6h2v12H4V6zm14 0h2v12h-2V6zm-9 3h6v6H9V9zM2 9h3v6H2V9zm17 0h3v6h-3V9z" />
    </svg>
  );
  if (type === 'CYCLING') return (
    <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M12 12m-3 0a3 3 0 106 0 3 3 0 00-6 0M5 12a7 7 0 0014 0M12 12V7l3-2" />
    </svg>
  );
  // YOGA
  return (
    <svg width={s} height={s} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M12 3a2 2 0 110 4 2 2 0 010-4zm-4 7h8l-1 4H9l-1-4zm1 4l-2 7m6-7l2 7" />
    </svg>
  );
}

// Article category icon (SVG, no emoji)
function CategoryIcon({ category }: { category: string }) {
  const upper = (category ?? '').toUpperCase();
  if (upper === 'RECOVERY') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
  if (upper === 'COGNITIVE') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
  );
  if (upper === 'METABOLISM') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  );
  // LONGEVITY / default
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

// Stat tile icons
function StatIcon({ label }: { label: string }) {
  if (label === 'Active Streak') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
    </svg>
  );
  if (label === 'Weekly Workouts') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
  if (label === 'Avg Sleep') return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );
  // Hydration
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2C12 2 4 10.5 4 15a8 8 0 0016 0c0-4.5-8-13-8-13z" />
    </svg>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const { user, isGuest, loading: userLoading, syncDevice } = useUser();
  const [latest, setLatest]     = useState<Biometric | null>(null);
  const [history, setHistory]   = useState<Biometric[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading]   = useState(true);
  const [syncing, setSyncing]   = useState(false);
  const [now] = useState(new Date());

  // Activities state
  const [activityGoal, setActivityGoal] = useState<ActivityGoal | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [showGoalForm, setShowGoalForm] = useState(false);

  // Goal Form State
  const [goalActivity, setGoalActivity] = useState('RUNNING');
  const [goalTarget, setGoalTarget]     = useState('20');

  // Log Form State
  const [logDuration, setLogDuration]           = useState('');
  const [logMetricValue, setLogMetricValue]     = useState('');
  const [logNotes, setLogNotes]                 = useState('');
  const [logExtraHeartRate, setLogExtraHeartRate] = useState('');
  const [logExtraSpeed, setLogExtraSpeed]       = useState('');
  const [logExtraSets, setLogExtraSets]         = useState('');
  const [logExtraReps, setLogExtraReps]         = useState('');
  const [logExtraMindfulness, setLogExtraMindfulness] = useState('8');
  const [submittingLog, setSubmittingLog]       = useState(false);

  // Redirect if not authenticated or if ADMIN
  useEffect(() => {
    if (!userLoading) {
      if (isGuest) {
        router.push('/login');
      } else if (user?.role === 'ADMIN') {
        router.push('/admin');
      }
    }
  }, [userLoading, isGuest, user, router]);

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const arts = await apiFetch('/articles?category=ALL+TOPICS&search=health');
      setArticles(arts.slice(0, 4));
    } catch (_) {}

    try {
      const goalRes = await apiFetch(`/activities/goal/${user.id}`);
      setActivityGoal(goalRes);
      if (goalRes) {
        setGoalActivity(goalRes.activityType);
        setGoalTarget(String(goalRes.targetValue));
      }
    } catch (_) {}

    try {
      const logsRes = await apiFetch(`/activities/logs/${user.id}`);
      setActivityLogs(logsRes || []);
    } catch (_) {}

    try {
      const [latestRes, historyRes] = await Promise.allSettled([
        apiFetch(`/biometrics/latest/${user.id}`),
        apiFetch(`/biometrics/history/${user.id}`),
      ]);
      if (latestRes.status === 'fulfilled' && latestRes.value)  setLatest(latestRes.value);
      if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value)) setHistory(historyRes.value);
    } catch (_) {}

    setLoading(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const res = await apiFetch(`/activities/goal/${user.id}`, {
        method: 'POST',
        body: JSON.stringify({ activityType: goalActivity, targetValue: Number(goalTarget) }),
      });
      setActivityGoal(res);
      setShowGoalForm(false);
      fetchData();
    } catch (err) { console.error('Failed to save activity goal:', err); }
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityGoal || !user) return;
    setSubmittingLog(true);

    try {
      let extraInfo: any = {};
      const type = activityGoal.activityType;
      if (type === 'RUNNING')  extraInfo.heartRate  = Number(logExtraHeartRate) || 140;
      if (type === 'CYCLING')  extraInfo.avgSpeed   = Number(logExtraSpeed) || 20;
      if (type === 'STRENGTH') { extraInfo.sets = Number(logExtraSets) || 3; extraInfo.reps = Number(logExtraReps) || 10; }
      if (type === 'YOGA')     extraInfo.mindfulnessScore = Number(logExtraMindfulness) || 8;

      await apiFetch(`/activities/logs/${user.id}`, {
        method: 'POST',
        body: JSON.stringify({
          activityType: type,
          duration:     Number(logDuration),
          metricValue:  Number(logMetricValue) || 0,
          extraInfo,
          notes: logNotes,
        }),
      });

      setLogDuration(''); setLogMetricValue(''); setLogNotes('');
      setLogExtraHeartRate(''); setLogExtraSpeed('');
      setLogExtraSets(''); setLogExtraReps(''); setLogExtraMindfulness('8');
      await fetchData();
    } catch (err) { console.error('Failed to create log entry:', err); }
    finally { setSubmittingLog(false); }
  };

  const getGoalProgress = () => {
    if (!activityGoal) return 0;
    const type = activityGoal.activityType;
    const weekLogs = activityLogs.filter(log => {
      if (log.activityType !== type) return false;
      const logDate    = new Date(log.createdAt);
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return logDate >= oneWeekAgo;
    });
    if (type === 'RUNNING' || type === 'CYCLING')
      return weekLogs.reduce((acc, l) => acc + l.metricValue, 0);
    return weekLogs.reduce((acc, l) => acc + l.duration, 0);
  };

  const metrics = {
    hrv:      latest?.hrvVariability ?? 68,
    sleep:    latest?.sleepQuality   ?? 92,
    vo2:      latest?.vo2Max         ?? 54.2,
    recovery: latest?.recoveryScore  ?? 86,
  };

  const hrvHistory      = history.length >= 2 ? history.map(h => h.hrvVariability) : [62, 65, 70, 66, 72, 68, metrics.hrv];
  const sleepHistory    = history.length >= 2 ? history.map(h => h.sleepQuality)   : [88, 91, 87, 93, 90, 94, metrics.sleep];
  const recoveryHistory = history.length >= 2 ? history.map(h => h.recoveryScore)  : [80, 83, 86, 82, 87, 84, metrics.recovery];

  const overallScore = Math.round((metrics.hrv / 1.2 + metrics.sleep + metrics.recovery) / 3);

  const statTiles = [
    { label: 'Active Streak',    value: '14',  unit: 'days',     color: '#f97316' },
    { label: 'Weekly Workouts',  value: '5',   unit: 'sessions', color: '#059669' },
    { label: 'Avg Sleep',        value: '7.4', unit: 'hrs',      color: '#8b5cf6' },
    { label: 'Hydration',        value: '2.8', unit: 'L today',  color: '#06b6d4' },
  ];

  const protocolItems = [
    { time: '06:00', task: 'Morning Sunlight Exposure',       done: true  },
    { time: '06:30', task: '500ml Water + Electrolytes',      done: true  },
    { time: '07:15', task: 'Cold Shower Protocol (2 min)',    done: true  },
    { time: '09:00', task: 'Zone 2 Cardio — 45 min',         done: false },
    { time: '21:30', task: 'Blue Light Block + Wind Down',    done: false },
  ];

  const inputCls = 'w-full bg-white border border-forest-border text-sm rounded-xl p-3 outline-none focus:border-emerald-accent focus:ring-2 focus:ring-emerald-accent/20 transition-all placeholder:text-muted-green/50';

  if (userLoading) return null;

  return (
    <div className="min-h-screen relative pb-20">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/30 z-0" />
      
      <div className="relative z-10">
      {/* ─── Hero Banner ─────────────────────────────── */}
      <div className="bg-white/85 backdrop-blur-xl border-b border-white/50 shadow-md px-6 md:px-10 py-14 md:py-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: '#059669' }}>{dateStr}</p>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight" style={{ color: '#0f2419' }}>
              {greeting()},<br />
              <span className="text-emerald-accent">{user?.name?.split(' ')[0] ?? 'Bio-Hacker'}</span>
            </h1>
            <p className="text-sm mt-2 text-muted-green">
              Your body is running at{' '}
              <span className="font-bold" style={{ color: '#0f2419' }}>{overallScore}%</span> optimisation today.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 flex flex-col gap-10">

        {/* ─── Biometric Rings ─────────────────────────── */}
        <div className="glaze-card p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Live Metrics</span>
              <h2 className="text-xl font-bold mt-1">Today's Biometrics</h2>
            </div>
            <span className="text-[10px] text-muted-green/60 tracking-widest border border-forest-border px-3 py-1 rounded-full">
              {latest ? 'LIVE DATA' : 'DEMO DATA'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 place-items-center">
            <MetricRing value={metrics.hrv}                max={120} label="HRV Variability" unit="ms"      color="#059669" />
            <MetricRing value={metrics.sleep}              max={100} label="Sleep Quality"   unit="%"       color="#8b5cf6" />
            <MetricRing value={Math.round(metrics.vo2)}   max={80}  label="VO2 Max"          unit="ml/kg"   color="#06b6d4" />
            <MetricRing value={metrics.recovery}           max={100} label="Recovery Score"   unit="%"       color="#f97316" />
          </div>

          <div className="mt-8 border-t border-forest-border pt-6 flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-green font-medium">Overall Optimisation Score</span>
              <span className="text-emerald-accent font-extrabold">{overallScore}%</span>
            </div>
            <div className="h-2 bg-forest-border/60 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-accent to-emerald-glow"
                style={{ width: `${overallScore}%`, transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)', boxShadow: '0 0 8px rgba(5,150,105,0.35)' }}
              />
            </div>
          </div>
        </div>

        {/* ─── Activity Goal + Log ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left: Goal / Progress */}
          <div className="lg:col-span-5 flex flex-col h-full">
            {!activityGoal || showGoalForm ? (
              <div className="glaze-card p-6 flex flex-col justify-between flex-grow">
                <div>
                  <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Setup Focus</span>
                  <h2 className="text-lg font-bold mt-1">Set Your Performance Goal</h2>
                  <p className="text-xs text-muted-green mt-1">Choose an activity to unlock a tailored logging dashboard.</p>
                </div>

                <form onSubmit={handleSaveGoal} className="flex flex-col gap-4 mt-6">
                  <div>
                    <label className="text-[10px] text-muted-green font-semibold uppercase tracking-wider block mb-2">Select Activity</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'RUNNING',  label: 'Running' },
                        { id: 'STRENGTH', label: 'Weights' },
                        { id: 'CYCLING',  label: 'Cycling' },
                        { id: 'YOGA',     label: 'Yoga'    },
                      ].map(act => (
                        <button
                          key={act.id} type="button"
                          onClick={() => setGoalActivity(act.id)}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            goalActivity === act.id
                              ? 'bg-emerald-accent/10 border-emerald-accent text-emerald-accent shadow-[0_0_10px_rgba(5,150,105,0.12)]'
                              : 'bg-white border-forest-border text-muted-green hover:text-emerald-accent hover:border-emerald-accent/40'
                          }`}
                        >
                          <span className="text-emerald-accent"><ActivityIcon type={act.id} size={16} /></span>
                          {act.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-green font-semibold uppercase tracking-wider block mb-2">
                      {goalActivity === 'RUNNING' || goalActivity === 'CYCLING'
                        ? 'Weekly Distance Target (km)'
                        : 'Weekly Duration Target (minutes)'}
                    </label>
                    <input
                      type="number" min="1" value={goalTarget}
                      onChange={e => setGoalTarget(e.target.value)}
                      placeholder="e.g. 20"
                      className={inputCls}
                      required
                    />
                  </div>

                  <div className="flex gap-2.5 mt-2">
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-accent hover:bg-emerald-glow font-extrabold text-xs tracking-wider py-3 rounded-full transition-all cursor-pointer keep-white"
                      style={{ color: '#ffffff' }}
                    >
                      ACTIVATE PROTOCOL
                    </button>
                    {activityGoal && (
                      <button
                        type="button"
                        onClick={() => setShowGoalForm(false)}
                        className="border border-forest-border text-muted-green hover:text-emerald-accent text-xs font-bold px-4 rounded-full transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            ) : (
              <div className="glaze-card p-6 flex flex-col justify-between flex-grow relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-accent/5 rounded-full blur-[60px] pointer-events-none" />

                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Weekly Protocol</span>
                      <h2 className="text-xl font-bold mt-1 flex items-center gap-2">
                        <span className="text-emerald-accent"><ActivityIcon type={activityGoal.activityType} size={20} /></span>
                        {activityGoal.activityType === 'RUNNING' ? 'Running Focus'
                          : activityGoal.activityType === 'CYCLING'  ? 'Cycling Focus'
                          : activityGoal.activityType === 'STRENGTH' ? 'Strength Focus'
                          : 'Yoga Focus'}
                      </h2>
                    </div>
                    <button
                      onClick={() => setShowGoalForm(true)}
                      className="text-[10px] font-bold text-emerald-accent hover:text-emerald-glow border border-emerald-accent/30 hover:border-emerald-accent bg-emerald-accent/5 px-3 py-1.5 rounded-full transition-all cursor-pointer"
                    >
                      EDIT GOAL
                    </button>
                  </div>

                  <div className="mt-6 flex flex-col gap-6">
                    <div>
                      <div className="flex justify-between items-end text-xs mb-2">
                        <span className="text-muted-green font-medium">Weekly Target Progress</span>
                        <span className="font-bold" style={{ color: '#0f2419' }}>
                          {getGoalProgress().toFixed(1)} / {activityGoal.targetValue} {activityGoal.activityType === 'RUNNING' || activityGoal.activityType === 'CYCLING' ? 'km' : 'mins'}
                        </span>
                      </div>
                      <div className="h-2.5 bg-forest-border/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-accent to-emerald-glow shadow-[0_0_8px_rgba(5,150,105,0.3)]"
                          style={{ width: `${Math.min(100, (getGoalProgress() / activityGoal.targetValue) * 100)}%`, transition: 'width 0.8s ease' }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-2">
                      <div className="bg-forest-panel/60 rounded-xl p-3 border border-forest-border/40">
                        <p className="text-[9px] text-muted-green/50 tracking-wider uppercase">Completeness</p>
                        <p className="text-sm font-bold mt-0.5" style={{ color: '#0f2419' }}>
                          {Math.round((getGoalProgress() / activityGoal.targetValue) * 100)}%
                        </p>
                      </div>
                      <div className="bg-forest-panel/60 rounded-xl p-3 border border-forest-border/40">
                        <p className="text-[9px] text-muted-green/50 tracking-wider uppercase">Remaining</p>
                        <p className="text-sm font-bold mt-0.5" style={{ color: '#0f2419' }}>
                          {Math.max(0, activityGoal.targetValue - getGoalProgress()).toFixed(1)} {activityGoal.activityType === 'RUNNING' || activityGoal.activityType === 'CYCLING' ? 'km' : 'mins'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-forest-border/40 flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-accent/15 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-emerald-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <p className="text-[10px] text-muted-green leading-relaxed">
                    Nice work! Your daily logs update this tracker dynamically.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Tailored Log Form */}
          <div className="lg:col-span-7">
            <div className="glaze-card p-6 h-full flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Telemetry Entry</span>
                <h2 className="text-lg font-bold mt-1">Log Today's Workout</h2>
                {!activityGoal ? (
                  <p className="text-xs text-muted-green mt-2">Please activate a goal focus on the left panel to unlock the tailored logger.</p>
                ) : (
                  <p className="text-xs text-muted-green mt-1">
                    Entering log parameters for an active <strong style={{ color: '#0f2419' }}>{activityGoal.activityType}</strong> protocol.
                  </p>
                )}
              </div>

              {activityGoal ? (
                <form onSubmit={handleCreateLog} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="md:col-span-1">
                    <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Duration (Minutes)</label>
                    <input type="number" min="1" value={logDuration} onChange={e => setLogDuration(e.target.value)} placeholder="e.g. 45" className={inputCls} required />
                  </div>

                  {activityGoal.activityType === 'RUNNING' && (
                    <>
                      <div className="md:col-span-1">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Distance (km)</label>
                        <input type="number" step="0.1" min="0.1" value={logMetricValue} onChange={e => setLogMetricValue(e.target.value)} placeholder="e.g. 5.5" className={inputCls} required />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Average Heart Rate (bpm)</label>
                        <input type="number" min="40" max="220" value={logExtraHeartRate} onChange={e => setLogExtraHeartRate(e.target.value)} placeholder="e.g. 145" className={inputCls} />
                      </div>
                    </>
                  )}

                  {activityGoal.activityType === 'CYCLING' && (
                    <>
                      <div className="md:col-span-1">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Distance (km)</label>
                        <input type="number" step="0.1" min="0.1" value={logMetricValue} onChange={e => setLogMetricValue(e.target.value)} placeholder="e.g. 15.0" className={inputCls} required />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Average Speed (km/h)</label>
                        <input type="number" step="0.1" min="1" value={logExtraSpeed} onChange={e => setLogExtraSpeed(e.target.value)} placeholder="e.g. 24.5" className={inputCls} />
                      </div>
                    </>
                  )}

                  {activityGoal.activityType === 'STRENGTH' && (
                    <>
                      <div className="md:col-span-1">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Heavy Lift Weight (kg)</label>
                        <input type="number" step="0.5" min="0" value={logMetricValue} onChange={e => setLogMetricValue(e.target.value)} placeholder="e.g. 65" className={inputCls} required />
                      </div>
                      <div className="md:col-span-1">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Total Sets</label>
                        <input type="number" min="1" value={logExtraSets} onChange={e => setLogExtraSets(e.target.value)} placeholder="e.g. 4" className={inputCls} />
                      </div>
                      <div className="md:col-span-1">
                        <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Reps Per Set</label>
                        <input type="number" min="1" value={logExtraReps} onChange={e => setLogExtraReps(e.target.value)} placeholder="e.g. 10" className={inputCls} />
                      </div>
                    </>
                  )}

                  {activityGoal.activityType === 'YOGA' && (
                    <div className="md:col-span-1">
                      <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Mindfulness Rating (1-10)</label>
                      <select
                        value={logExtraMindfulness}
                        onChange={e => setLogExtraMindfulness(e.target.value)}
                        className={inputCls}
                      >
                        {[1,2,3,4,5,6,7,8,9,10].map(val => (
                          <option key={val} value={val} className="bg-white">
                            {val} — {val >= 8 ? 'Deep Focus' : val >= 5 ? 'Moderate' : 'Distracted'}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="text-[10px] text-muted-green font-semibold uppercase block mb-1.5">Workout Notes</label>
                    <textarea
                      value={logNotes}
                      onChange={e => setLogNotes(e.target.value)}
                      placeholder="Felt strong, hydration levels optimal..."
                      rows={2}
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  <div className="md:col-span-2 mt-2">
                    <button
                      type="submit"
                      disabled={submittingLog}
                      className="w-full bg-emerald-accent hover:bg-emerald-glow font-extrabold text-xs tracking-wider py-3 rounded-full transition-all cursor-pointer disabled:opacity-50 keep-white"
                      style={{ color: '#ffffff' }}
                    >
                      {submittingLog ? 'RECORDING...' : 'LOG PROTOCOL WORKOUT'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-8 py-10 border border-dashed border-forest-border rounded-2xl flex flex-col items-center justify-center text-center text-muted-green gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest-panel border border-forest-border flex items-center justify-center">
                    <svg className="w-5 h-5 text-muted-green/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <p className="text-xs">Select your workout type and goals to unlock custom logging dials.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Activity Log History ──────────────── */}
        {activityGoal && activityLogs.length > 0 && (
          <div className="glaze-card p-6 flex flex-col gap-5">
            <div>
              <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Performance Registry</span>
              <h2 className="text-lg font-bold mt-1">Logged Workouts History</h2>
              <p className="text-xs text-muted-green mt-0.5">Your historic entries for the active bio-protocol.</p>
            </div>

            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
              {activityLogs.map((log) => {
                let parsedExtra: any = {};
                try { if (log.extraInfo) parsedExtra = JSON.parse(log.extraInfo); } catch (_) {}

                return (
                  <div key={log.id} className="bg-forest-panel/60 border border-forest-border/40 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-emerald-accent/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-white border border-forest-border flex items-center justify-center text-emerald-accent shrink-0">
                        <ActivityIcon type={log.activityType} size={18} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider">{log.activityType} WORKOUT</h4>
                        <p className="text-[10px] text-muted-green/60 mt-0.5">
                          {new Date(log.createdAt).toLocaleDateString('en-US', {
                            weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 md:gap-6 text-xs text-muted-green">
                      <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                        <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Duration</span>
                        <span className="font-bold" style={{ color: '#0f2419' }}>{log.duration} mins</span>
                      </div>

                      {(log.activityType === 'RUNNING' || log.activityType === 'CYCLING') && (
                        <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                          <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Distance</span>
                          <span className="font-bold" style={{ color: '#0f2419' }}>{log.metricValue} km</span>
                        </div>
                      )}
                      {log.activityType === 'RUNNING' && parsedExtra.heartRate && (
                        <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                          <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Avg HR</span>
                          <span className="font-bold" style={{ color: '#0f2419' }}>{parsedExtra.heartRate} bpm</span>
                        </div>
                      )}
                      {log.activityType === 'CYCLING' && parsedExtra.avgSpeed && (
                        <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                          <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Avg Speed</span>
                          <span className="font-bold" style={{ color: '#0f2419' }}>{parsedExtra.avgSpeed} km/h</span>
                        </div>
                      )}
                      {log.activityType === 'STRENGTH' && (
                        <>
                          <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                            <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Max Weight</span>
                            <span className="font-bold" style={{ color: '#0f2419' }}>{log.metricValue} kg</span>
                          </div>
                          {parsedExtra.sets && parsedExtra.reps && (
                            <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                              <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Sets/Reps</span>
                              <span className="font-bold" style={{ color: '#0f2419' }}>{parsedExtra.sets} x {parsedExtra.reps}</span>
                            </div>
                          )}
                        </>
                      )}
                      {log.activityType === 'YOGA' && parsedExtra.mindfulnessScore && (
                        <div className="bg-white px-3 py-1.5 rounded-lg border border-forest-border/30">
                          <span className="text-[9px] block text-muted-green/45 uppercase font-medium">Mindfulness</span>
                          <span className="font-bold" style={{ color: '#0f2419' }}>{parsedExtra.mindfulnessScore} / 10</span>
                        </div>
                      )}
                    </div>

                    {log.notes && (
                      <div className="w-full md:w-auto md:max-w-xs text-[10px] text-muted-green/75 italic border-l border-forest-border/40 pl-3 py-1">
                        "{log.notes}"
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── Stat Tiles ──────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statTiles.map((tile) => (
            <div key={tile.label} className="glaze-card p-5 flex flex-col gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${tile.color}15`, border: `1px solid ${tile.color}30`, color: tile.color }}
              >
                <StatIcon label={tile.label} />
              </div>
              <div>
                <p className="text-2xl font-extrabold leading-none" style={{ color: '#0f2419' }}>
                  {tile.value}
                  <span className="text-xs text-muted-green font-medium ml-1">{tile.unit}</span>
                </p>
                <p className="text-[10px] text-muted-green tracking-wider mt-0.5">{tile.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Trend Charts ────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glaze-card p-6 flex flex-col gap-4">
            <div>
              <span className="text-[9px] text-emerald-accent tracking-widest font-extrabold uppercase">7-Day Trend</span>
              <h3 className="text-sm font-bold mt-1">HRV Variability</h3>
            </div>
            <div className="h-16"><Sparkline data={hrvHistory} color="#059669" /></div>
            <div className="flex justify-between text-[9px] text-muted-green/60 font-medium">
              {DAYS.slice(-hrvHistory.length).map(d => <span key={d}>{d}</span>)}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-extrabold" style={{ color: '#0f2419' }}>{metrics.hrv}<span className="text-xs text-muted-green ml-1">ms</span></span>
              <span className="text-[10px] text-emerald-accent font-bold">+3ms vs last week</span>
            </div>
          </div>

          <div className="glaze-card p-6 flex flex-col gap-4">
            <div>
              <span className="text-[9px] text-purple-500 tracking-widest font-extrabold uppercase">7-Day Trend</span>
              <h3 className="text-sm font-bold mt-1">Sleep Quality</h3>
            </div>
            <div className="h-16"><Sparkline data={sleepHistory} color="#8b5cf6" /></div>
            <div className="flex justify-between text-[9px] text-muted-green/60 font-medium">
              {DAYS.slice(-sleepHistory.length).map(d => <span key={d}>{d}</span>)}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-extrabold" style={{ color: '#0f2419' }}>{metrics.sleep}<span className="text-xs text-muted-green ml-1">%</span></span>
              <span className="text-[10px] text-purple-500 font-bold">Excellent</span>
            </div>
          </div>

          <div className="glaze-card p-6 flex flex-col gap-4">
            <div>
              <span className="text-[9px] text-orange-500 tracking-widest font-extrabold uppercase">7-Day Trend</span>
              <h3 className="text-sm font-bold mt-1">Recovery Score</h3>
            </div>
            <div className="h-16"><Sparkline data={recoveryHistory} color="#f97316" /></div>
            <div className="flex justify-between text-[9px] text-muted-green/60 font-medium">
              {DAYS.slice(-recoveryHistory.length).map(d => <span key={d}>{d}</span>)}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-extrabold" style={{ color: '#0f2419' }}>{metrics.recovery}<span className="text-xs text-muted-green ml-1">%</span></span>
              <span className="text-[10px] text-orange-500 font-bold">Peak Zone</span>
            </div>
          </div>
        </div>

        {/* ─── Today's Protocol ────────────────────────── */}
        <div className="glaze-card p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Daily Routine</span>
              <h2 className="text-xl font-bold mt-1">Today's Protocol</h2>
            </div>
            <span className="text-[10px] text-muted-green/70 border border-forest-border px-3 py-1.5 rounded-full">3 / 5 Complete</span>
          </div>

          <div className="flex flex-col gap-3">
            {protocolItems.map((item) => (
              <div
                key={item.task}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  item.done
                    ? 'border-emerald-accent/20 bg-emerald-accent/5'
                    : 'border-forest-border bg-white'
                }`}
              >
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${item.done ? 'text-muted-green line-through' : ''}`} style={!item.done ? { color: '#0f2419' } : {}}>
                    {item.task}
                  </p>
                  <p className="text-[10px] text-muted-green/60 mt-0.5">{item.time}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                  item.done ? 'bg-emerald-accent border-emerald-accent' : 'border-forest-border'
                }`}>
                  {item.done && (
                    <svg className="w-3 h-3" fill="none" stroke="#ffffff" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Recent Articles ─────────────────────────── */}
        <div className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-emerald-accent tracking-widest font-extrabold uppercase">Curated For You</span>
              <h2 className="text-xl font-bold mt-1">Recommended Reads</h2>
            </div>
            <Link href="/" className="text-xs text-muted-green hover:text-emerald-accent transition-colors font-bold tracking-wider">
              BROWSE ALL →
            </Link>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {articles.map((art) => (
                <Link key={art.id} href={`/articles/${art.id}`}
                  onClick={() => {
                    try { sessionStorage.setItem(`hp_article_${art.id}`, JSON.stringify(art)); } catch (_) {}
                  }}
                  className="glaze-card p-5 flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-accent/10 border border-emerald-accent/20 flex items-center justify-center text-emerald-accent shrink-0">
                    <CategoryIcon category={art.category} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] text-muted-green tracking-widest font-bold uppercase mb-1">{art.category} · {art.readTime}</p>
                    <h4 className="text-sm font-bold group-hover:text-emerald-accent transition-colors line-clamp-2 leading-snug">{art.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] text-muted-green/60">{art.authorName}</p>
                      {formatRelativeDate(art.publishedAt) && (
                        <>
                          <span className="text-muted-green/30 text-[9px]">·</span>
                          <span className="text-[10px] text-emerald-accent/70 font-medium">{formatRelativeDate(art.publishedAt)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <svg className="w-4 h-4 text-muted-green/40 group-hover:text-emerald-accent shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="glaze-card p-5 h-20 animate-pulse bg-forest-panel/60" />
              ))}
            </div>
          )}
        </div>

      </div>
      </div>
    </div>
  );
}
