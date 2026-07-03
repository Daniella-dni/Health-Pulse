'use client';

import React, { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { apiFetch } from '@/utils/api';

interface UserData {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string;
  createdAt: string;
}

interface StatsData {
  totalUsers: number;
  experts: number;
  standardUsers: number;
  activeArticles: number;
  serverLoad: number;
  apiUptime: string;
}

interface ArticleData {
  id: number;
  title: string;
  category: string;
  authorName: string | null;
  readTime: string | null;
  createdAt: string;
}

export default function AdminDashboard() {
  const { user, loading: userLoading } = useUser();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'USERS' | 'CONTENT'>('OVERVIEW');
  
  const [users, setUsers] = useState<UserData[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      loadData();
    }
  }, [user, activeTab]);

  async function loadData() {
    setLoading(true);
    try {
      if (activeTab === 'OVERVIEW') {
        const data = await apiFetch('/users/stats');
        setStats(data);
      } else if (activeTab === 'USERS') {
        const data = await apiFetch('/users');
        setUsers(data);
      } else if (activeTab === 'CONTENT') {
        const data = await apiFetch('/articles');
        setArticles(data);
      }
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUser(id: number) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await apiFetch(`/users/${id}`, { method: 'DELETE' });
      setUsers(users.filter(u => u.id !== id));
    } catch (e) {
      alert('Failed to delete user');
    }
  }

  async function handleRoleChange(id: number, newRole: string) {
    try {
      await apiFetch(`/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      setUsers(users.map(u => (u.id === id ? { ...u, role: newRole } : u)));
    } catch (e) {
      alert('Failed to update role');
    }
  }

  async function handleDeleteArticle(id: number) {
    if (!confirm('Are you sure you want to delete this article?')) return;
    try {
      await apiFetch(`/articles/${id}`, { method: 'DELETE' });
      setArticles(articles.filter(a => a.id !== id));
    } catch (e) {
      alert('Failed to delete article');
    }
  }

  if (userLoading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-10 rounded-[2rem] text-center">
          <h1 className="text-3xl font-bold text-red-400 mb-4">Unauthorized Access</h1>
          <p>You do not have permission to view this command center.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative pb-20 pt-32">
      <div className="fixed inset-0 bg-[url('/bg.png')] bg-cover bg-center z-0" />
      <div className="fixed inset-0 bg-forest-dark/80 backdrop-blur-sm z-0" />

      <div className="relative z-20 max-w-7xl mx-auto px-6">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-emerald-accent font-extrabold tracking-widest text-[10px] uppercase mb-2 block">
              Command Center
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              System <span className="text-emerald-accent">Administration</span>
            </h1>
            <p className="text-white/70 max-w-2xl text-sm leading-relaxed">
              Oversee platform health, manage users, and moderate content from the central dashboard.
            </p>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex bg-black/20 backdrop-blur-md border border-white/10 p-1.5 rounded-xl">
            {['OVERVIEW', 'USERS', 'CONTENT'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-2.5 rounded-lg text-xs font-bold tracking-widest transition-all ${
                  activeTab === tab
                    ? 'bg-emerald-accent text-white shadow-lg shadow-emerald-accent/20'
                    : 'text-white/50 hover:text-white/90 hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === 'OVERVIEW' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-[2rem]">
              <div className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-2">Total Users</div>
              <div className="text-4xl font-extrabold text-white">{stats?.totalUsers || '-'}</div>
              <div className="text-emerald-400 text-xs mt-2 font-medium">↑ +12% this week</div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-[2rem]">
              <div className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-2">Active Articles</div>
              <div className="text-4xl font-extrabold text-white">{stats?.activeArticles || '-'}</div>
              <div className="text-emerald-400 text-xs mt-2 font-medium">Live on Discover</div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-[2rem]">
              <div className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-2">Server Load</div>
              <div className="text-4xl font-extrabold text-emerald-accent">{stats?.serverLoad || '-'}%</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-emerald-accent h-full rounded-full" style={{ width: `${stats?.serverLoad || 0}%` }} />
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-[2rem]">
              <div className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-2">API Uptime</div>
              <div className="text-4xl font-extrabold text-white">{stats?.apiUptime || '-'}</div>
              <div className="text-emerald-400 text-xs mt-2 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> All systems operational
              </div>
            </div>
          </div>
        )}

        {/* ── Users Tab ── */}
        {activeTab === 'USERS' && (
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Registered Users</h2>
            </div>
            {loading ? (
              <div className="p-12 text-center text-white/50">Loading users...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="p-4 pl-8 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">User</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">Role</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">Joined Date</th>
                      <th className="p-4 pr-8 text-[10px] uppercase tracking-widest font-extrabold text-muted-green text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-4 pl-8">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-emerald-accent/20 border border-emerald-accent/40 flex items-center justify-center text-emerald-accent font-bold text-xs shrink-0 overflow-hidden">
                              <img
                                src={u.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${u.name}`}
                                alt={u.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${u.name}`;
                                }}
                              />
                            </div>
                            <div>
                              <div className="text-white font-bold text-sm">{u.name}</div>
                              <div className="text-muted-green/80 text-xs">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            disabled={u.id === user.id}
                            className="bg-forest-dark/50 border border-white/20 text-white text-xs rounded-lg px-3 py-1.5 outline-none focus:border-emerald-accent"
                          >
                            <option value="USER">USER</option>
                            <option value="EXPERT">EXPERT</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="p-4 text-white/70 text-xs">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 pr-8 text-right">
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={u.id === user.id}
                            className={`text-xs font-bold tracking-widest px-4 py-2 rounded-lg transition-colors ${
                              u.id === user.id 
                                ? 'text-white/20 cursor-not-allowed' 
                                : 'text-red-400 hover:bg-red-400/10 cursor-pointer'
                            }`}
                          >
                            DELETE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Content Tab ── */}
        {activeTab === 'CONTENT' && (
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Platform Content</h2>
            </div>
            {loading ? (
              <div className="p-12 text-center text-white/50">Loading articles...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="p-4 pl-8 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">Article</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">Category</th>
                      <th className="p-4 text-[10px] uppercase tracking-widest font-extrabold text-muted-green">Author</th>
                      <th className="p-4 pr-8 text-[10px] uppercase tracking-widest font-extrabold text-muted-green text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {articles.map(a => (
                      <tr key={a.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-4 pl-8">
                          <div className="text-white font-bold text-sm max-w-sm truncate">{a.title}</div>
                          <div className="text-muted-green/80 text-xs mt-0.5">{new Date(a.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-full border text-emerald-400 bg-emerald-400/10 border-emerald-400/20 uppercase">
                            {a.category}
                          </span>
                        </td>
                        <td className="p-4 text-white/70 text-xs">
                          {a.authorName || 'The Guardian'}
                        </td>
                        <td className="p-4 pr-8 text-right">
                          <button
                            onClick={() => handleDeleteArticle(a.id)}
                            className="text-xs font-bold tracking-widest px-4 py-2 rounded-lg transition-colors text-red-400 hover:bg-red-400/10 cursor-pointer"
                          >
                            DELETE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
