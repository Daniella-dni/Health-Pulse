'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '@/utils/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string;
}

interface UserContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isGuest: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  syncDevice: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  // On mount: restore session from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('hp_token');
    const storedUser = localStorage.getItem('hp_user');
    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as User;
        setToken(storedToken);
        setUser(parsed);
        setIsGuest(false);
      } catch {
        // Corrupted data — clear it
        localStorage.removeItem('hp_token');
        localStorage.removeItem('hp_user');
        setIsGuest(true);
      }
    } else {
      setIsGuest(true);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('hp_token', data.access_token);
      localStorage.setItem('hp_user', JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
      setIsGuest(false);
      return data.user;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('hp_token');
    localStorage.removeItem('hp_user');
    setToken(null);
    setUser(null);
    setIsGuest(true);
  };

  const syncDevice = async () => {
    if (!user) return;
    try {
      const currentLatest = await apiFetch(`/biometrics/latest/${user.id}`).catch(() => null);

      const newSleep    = Math.min(100, Math.max(70, (currentLatest?.sleepQuality  || 90) + (Math.random() > 0.5 ? 1 : -1)));
      const newHrv      = Math.min(120, Math.max(40, (currentLatest?.hrvVariability || 68) + Math.floor(Math.random() * 4 - 2)));
      const newRecovery = Math.min(100, Math.max(50, (currentLatest?.recoveryScore  || 85) + Math.floor(Math.random() * 6 - 3)));

      await apiFetch(`/biometrics/${user.id}`, {
        method: 'POST',
        body: JSON.stringify({
          sleepQuality:   newSleep,
          hrvVariability: newHrv,
          vo2Max:         54.2,
          recoveryScore:  newRecovery,
        }),
      });

      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  return (
    <UserContext.Provider value={{ user, token, loading, isGuest, login, logout, syncDevice }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
