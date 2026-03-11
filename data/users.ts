export type UserRole = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER';

export interface User {
  id: string;
  school_id: string | null;
  class_id: string | null;
  username: string;
  email: string;
  full_name: string;
  password: string;
  role: UserRole;
  is_active: boolean;
}

export const users: User[] = [
  {
    id: '1',
    school_id: null,
    class_id: null,
    username: 'superadmin',
    email: 'superadmin@simoka.id',
    full_name: 'Super Administrator',
    password: 'superadmin123',
    role: 'SUPER_ADMIN',
    is_active: true,
  },
  {
    id: '2',
    school_id: '11111111-1111-4111-8111-111111111111',
    class_id: null,
    username: 'adminsekolah',
    email: 'admin@sekolah.id',
    full_name: 'Budi Santoso',
    password: 'adminsekolah123',
    role: 'SCHOOL_ADMIN',
    is_active: true,
  },
  {
    id: '3',
    school_id: '11111111-1111-4111-8111-111111111111',
    class_id: 'c1',
    username: 'guru1',
    email: 'guru@sekolah.id',
    full_name: 'Siti Rahayu',
    password: 'guru123',
    role: 'TEACHER',
    is_active: true,
  },
];
