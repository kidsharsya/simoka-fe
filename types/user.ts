import { UserRole } from '@/data/users';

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
  school_id: string | null;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
}
