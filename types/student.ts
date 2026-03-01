export type Gender = 'L' | 'P';

export interface Student {
  student_id: string;
  school_id: string;
  class_id: string;
  full_name: string;
  nisn: string;
  gender: Gender;
  birth_date: string;
  is_active: boolean;
}

export interface CreateStudentPayload {
  school_id: string;
  class_id: string;
  full_name: string;
  nisn: string;
  gender: Gender;
  birth_date: string;
}

export interface UpdateStudentPayload {
  school_id: string;
  class_id: string;
  full_name: string;
  nisn: string;
  gender: Gender;
  birth_date: string;
  is_active: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export function getGenderLabel(gender: Gender): string {
  return gender === 'L' ? 'Laki-laki' : 'Perempuan';
}
