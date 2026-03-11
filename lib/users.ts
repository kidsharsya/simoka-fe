'use client';

import { apiFetch } from '@/lib/api';
import { User, CreateUserPayload, UpdateUserPayload } from '@/types/user';

export interface UserListResponse {
  items: User[];
  total: number;
  limit: number;
  offset: number;
}

export async function getUsers(limit = 20, offset = 0, filters?: { role?: string; school_id?: string }): Promise<UserListResponse> {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (filters?.role) params.set('role', filters.role);
  if (filters?.school_id) params.set('school_id', filters.school_id);
  return apiFetch<UserListResponse>(`/api/users?${params.toString()}`);
}

export async function getUserById(userId: string): Promise<User> {
  return apiFetch<User>(`/api/users/${encodeURIComponent(userId)}`);
}

export async function createUser(data: CreateUserPayload): Promise<User> {
  return apiFetch<User>('/api/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateUser(userId: string, data: UpdateUserPayload): Promise<User> {
  return apiFetch<User>(`/api/users/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteUser(userId: string): Promise<void> {
  await apiFetch(`/api/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}
