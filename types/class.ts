export interface Class {
  class_id: string;
  school_id: string;
  homeroom_teacher_id: string | null;
  name: string;
  academic_year: string;
  is_active: boolean;
}

export interface CreateClassPayload {
  school_id: string;
  homeroom_teacher_id: string | null;
  name: string;
  academic_year: string;
}

export interface UpdateClassPayload {
  school_id?: string;
  homeroom_teacher_id?: string | null;
  name?: string;
  academic_year?: string;
  is_active?: boolean;
}
