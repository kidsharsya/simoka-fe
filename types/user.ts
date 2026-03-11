export type UserRole = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER';

export interface User {
  user_id: string;
  school_id: string | null;
  class_id: string | null;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
}

export interface CreateUserPayload {
  school_id: string | null;
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
}

export interface CreateTeacherPayload {
  email: string;
  password: string;
  full_name: string;
}

export interface UpdateUserPayload {
  school_id?: string | null;
  email?: string;
  full_name?: string;
  role?: UserRole;
  is_active?: boolean;
  password?: string;
}
