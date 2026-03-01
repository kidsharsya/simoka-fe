export type UserRole = 'SUPER_ADMIN' | 'ADMIN_SCHOOL' | 'TEACHER';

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
    school_id: 's1',
    class_id: null,
    username: 'adminsekolah',
    email: 'admin@sekolah.id',
    full_name: 'Budi Santoso',
    password: 'adminsekolah123',
    role: 'ADMIN_SCHOOL',
    is_active: true,
  },
  {
    id: '3',
    school_id: 's1',
    class_id: 'c1',
    username: 'guru1',
    email: 'guru@sekolah.id',
    full_name: 'Siti Rahayu',
    password: 'guru123',
    role: 'TEACHER',
    is_active: true,
  },
  {
    id: '4',
    school_id: 's2',
    class_id: null,
    username: 'adminyogya',
    email: 'admin@sdyogya.id',
    full_name: 'Andi Wijaya',
    password: 'adminyogya123',
    role: 'ADMIN_SCHOOL',
    is_active: true,
  },
  {
    id: '5',
    school_id: 's2',
    class_id: null,
    username: 'guru2',
    email: 'guru2@sdyogya.id',
    full_name: 'Dewi Lestari',
    password: 'guru456',
    role: 'TEACHER',
    is_active: false,
  },
  {
    id: '6',
    school_id: 's4',
    class_id: null,
    username: 'adminsby',
    email: 'admin@sdsby.id',
    full_name: 'Rudi Hartono',
    password: 'adminsby123',
    role: 'ADMIN_SCHOOL',
    is_active: true,
  },
];
