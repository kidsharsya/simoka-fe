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
  has_face_template?: boolean;
  face_template_count?: number;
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
  school_id?: string;
  class_id?: string;
  full_name?: string;
  nisn?: string;
  gender?: Gender;
  birth_date?: string;
  is_active?: boolean;
}

export function getGenderLabel(gender: Gender | string): string {
  return gender === 'L' ? 'Laki-laki' : 'Perempuan';
}
