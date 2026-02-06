'use client';

import { users, User, UserRole } from '@/data/users';

const AUTH_KEY = 'simoka_auth_user';

export function login(email: string, password: string): User | null {
  const user = users.find((u) => u.email === email && u.password === password);

  if (user) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    }
    return user;
  }

  return null;
}

export function logout(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function getCurrentUser(): User | null {
  if (typeof window !== 'undefined') {
    const userData = localStorage.getItem(AUTH_KEY);
    if (userData) {
      return JSON.parse(userData) as User;
    }
  }
  return null;
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/super-admin/dashboard';
    case 'ADMIN_SCHOOL':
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
    case 'ADMIN_SCHOOL':
      return 'Admin Sekolah';
    case 'TEACHER':
      return 'Guru';
    default:
      return 'User';
  }
}
