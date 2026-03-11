import { Class } from '@/types/class';

export const initialClasses: Class[] = [
  {
    class_id: 'c1',
    school_id: '11111111-1111-4111-8111-111111111111',
    homeroom_teacher_id: '3',
    name: 'Kelas 1A',
    academic_year: '2025/2026',
    is_active: true,
  },
  {
    class_id: 'c2',
    school_id: '11111111-1111-4111-8111-111111111111',
    homeroom_teacher_id: null,
    name: 'Kelas 2A',
    academic_year: '2025/2026',
    is_active: true,
  },
  {
    class_id: 'c3',
    school_id: '11111111-1111-4111-8111-111111111111',
    homeroom_teacher_id: null,
    name: 'Kelas 3A',
    academic_year: '2025/2026',
    is_active: false,
  },
  {
    class_id: 'c4',
    school_id: 's2',
    homeroom_teacher_id: '5',
    name: 'Kelas 1A',
    academic_year: '2025/2026',
    is_active: true,
  },
  {
    class_id: 'c5',
    school_id: 's2',
    homeroom_teacher_id: null,
    name: 'Kelas 2A',
    academic_year: '2025/2026',
    is_active: true,
  },
];
