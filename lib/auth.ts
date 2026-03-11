'use client';

import { User, UserRole } from '@/data/users';
import { apiFetch, ApiError } from '@/lib/api';

const TOKEN_KEY = 'simoka_access_token';
const REFRESH_KEY = 'simoka_refresh_token';
const USER_KEY = 'simoka_auth_user';

// ─── Session helpers ───

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

function setTokens(access: string, refresh: string): void {
  sessionStorage.setItem(TOKEN_KEY, access);
  sessionStorage.setItem(REFRESH_KEY, refresh);
}

function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

// ─── API types ───

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  message: string;
}

interface MeResponse {
  user_id: string;
  school_id: string | null;
  class_id: string | null;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  message: string | null;
}

// ─── Auth functions ───

export async function login(email: string, password: string): Promise<User> {
  const loginRes = await apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  setTokens(loginRes.access_token, loginRes.refresh_token);

  const me = await apiFetch<MeResponse>('/api/auth/me');

  const user: User = {
    id: me.user_id,
    school_id: me.school_id,
    class_id: me.class_id,
    username: me.email,
    email: me.email,
    full_name: me.full_name,
    password: '',
    role: me.role,
    is_active: me.is_active,
  };

  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function logout(): Promise<void> {
  const refreshToken = sessionStorage.getItem(REFRESH_KEY);
  if (refreshToken) {
    try {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    } catch {
      // Ignore errors — clear session regardless
    }
  }
  clearSession();
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = sessionStorage.getItem(USER_KEY);
  if (data) {
    return JSON.parse(data) as User;
  }
  return null;
}

export function isAuthenticated(): boolean {
  return getAccessToken() !== null && getCurrentUser() !== null;
}

export async function verifyAuth(): Promise<User | null> {
  const token = getAccessToken();
  if (!token) return null;

  try {
    const me = await apiFetch<MeResponse>('/api/auth/me');
    const user: User = {
      id: me.user_id,
      school_id: me.school_id,
      class_id: me.class_id,
      username: me.email,
      email: me.email,
      full_name: me.full_name,
      password: '',
      role: me.role,
      is_active: me.is_active,
    };
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      clearSession();
    }
    return null;
  }
}

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/super-admin/dashboard';
    case 'SCHOOL_ADMIN':
      return '/admin-school/dashboard';
    case 'TEACHER':
      return '/teacher/dashboard';
    default:
      return '/login';
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Super Admin';
    case 'SCHOOL_ADMIN':
      return 'Admin Sekolah';
    case 'TEACHER':
      return 'Guru';
    default:
      return 'User';
  }
}
