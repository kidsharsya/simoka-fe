'use client';

import { apiFetch } from '@/lib/api';
import { School, CreateSchoolPayload } from '@/types/school';

export interface SchoolListResponse {
  items: School[];
  total: number;
  limit: number;
  offset: number;
}

export async function getSchools(limit = 20, offset = 0): Promise<SchoolListResponse> {
  return apiFetch<SchoolListResponse>(`/api/schools?limit=${limit}&offset=${offset}`);
}

export async function getSchoolById(schoolId: string): Promise<School> {
  return apiFetch<School>(`/api/schools/${encodeURIComponent(schoolId)}`);
}

export async function createSchool(data: CreateSchoolPayload): Promise<School> {
  return apiFetch<School>('/api/schools', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateSchool(schoolId: string, data: Partial<CreateSchoolPayload>): Promise<School> {
  return apiFetch<School>(`/api/schools/${encodeURIComponent(schoolId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteSchool(schoolId: string): Promise<void> {
  await apiFetch(`/api/schools/${encodeURIComponent(schoolId)}`, {
    method: 'DELETE',
  });
}
