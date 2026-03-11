'use client';

import { apiFetch } from '@/lib/api';
import { Class, CreateClassPayload, UpdateClassPayload } from '@/types/class';

export interface ClassListResponse {
  items: Class[];
  total: number;
  limit: number;
  offset: number;
}

export async function getActiveClasses(schoolId: string, limit = 20, offset = 0): Promise<ClassListResponse> {
  return apiFetch<ClassListResponse>(`/api/schools/${encodeURIComponent(schoolId)}/classes/active?limit=${limit}&offset=${offset}`);
}

export async function getClassById(classId: string): Promise<Class> {
  return apiFetch<Class>(`/api/classes/${encodeURIComponent(classId)}`);
}

export async function createClass(data: CreateClassPayload): Promise<Class> {
  return apiFetch<Class>('/api/classes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateClass(classId: string, data: UpdateClassPayload): Promise<Class> {
  return apiFetch<Class>(`/api/classes/${encodeURIComponent(classId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteClass(classId: string): Promise<void> {
  await apiFetch(`/api/classes/${encodeURIComponent(classId)}`, {
    method: 'DELETE',
  });
}
