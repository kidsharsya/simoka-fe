export type UserRole = 'SUPER_ADMIN' | 'ADMIN_SCHOOL' | 'TEACHER';

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export const users: User[] = [
  {
    id: '1',
    username: 'superadmin',
    email: 'superadmin@simoka.id',
    password: 'superadmin123',
    role: 'SUPER_ADMIN',
  },
  {
    id: '2',
    username: 'adminsekolah',
    email: 'admin@sekolah.id',
    password: 'adminsekolah123',
    role: 'ADMIN_SCHOOL',
  },
  {
    id: '3',
    username: 'guru1',
    email: 'guru@sekolah.id',
    password: 'guru123',
    role: 'TEACHER',
  },
];
