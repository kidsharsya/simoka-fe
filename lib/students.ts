'use client';

import { apiFetch } from '@/lib/api';
import { Student, CreateStudentPayload, UpdateStudentPayload } from '@/types/student';

export interface StudentListResponse {
  items: Student[];
  total: number;
  limit: number;
  offset: number;
}

export async function getActiveStudents(schoolId: string, limit = 20, offset = 0): Promise<StudentListResponse> {
  return apiFetch<StudentListResponse>(`/api/schools/${encodeURIComponent(schoolId)}/students/active?limit=${limit}&offset=${offset}`);
}

export async function getClassStudents(classId: string, limit = 20, offset = 0): Promise<StudentListResponse> {
  return apiFetch<StudentListResponse>(`/api/classes/${encodeURIComponent(classId)}/students/active?limit=${limit}&offset=${offset}`);
}

export async function getStudentById(studentId: string): Promise<Student> {
  return apiFetch<Student>(`/api/students/${encodeURIComponent(studentId)}`);
}

export async function createStudent(data: CreateStudentPayload): Promise<Student> {
  return apiFetch<Student>('/api/students', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateStudent(studentId: string, data: UpdateStudentPayload): Promise<Student> {
  return apiFetch<Student>(`/api/students/${encodeURIComponent(studentId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteStudent(studentId: string): Promise<void> {
  await apiFetch(`/api/students/${encodeURIComponent(studentId)}`, {
    method: 'DELETE',
  });
}

export interface BulkImportResponse {
  school_id: string;
  class_id: string;
  created_count: number;
  student_ids: string[];
  message: string;
}

export async function bulkImportStudents(classId: string, file: File): Promise<BulkImportResponse> {
  const formData = new FormData();
  formData.append('file', file);

  return apiFetch<BulkImportResponse>(`/api/classes/${encodeURIComponent(classId)}/students/bulk`, {
    method: 'POST',
    body: formData,
  });
}
