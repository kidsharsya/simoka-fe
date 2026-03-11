import { School } from '@/types/school';

export const initialSchools: School[] = [
  {
    school_id: '11111111-1111-4111-8111-111111111111',
    name: 'SD Negeri 1 Surakarta',
    address: 'Jl. Slamet Riyadi No. 100, Surakarta, Jawa Tengah',
    is_active: true,
  },
  {
    school_id: 's2',
    name: 'SD Negeri 2 Yogyakarta',
    address: 'Jl. Malioboro No. 55, Yogyakarta, DIY',
    is_active: true,
  },
  {
    school_id: 's3',
    name: 'SD Negeri 3 Semarang',
    address: 'Jl. Pandanaran No. 12, Semarang, Jawa Tengah',
    is_active: false,
  },
  {
    school_id: 's4',
    name: 'SD Muhammadiyah 1 Surabaya',
    address: 'Jl. Darmo No. 78, Surabaya, Jawa Timur',
    is_active: true,
  },
  {
    school_id: 's5',
    name: 'SD Islam Terpadu Bandung',
    address: 'Jl. Dago No. 33, Bandung, Jawa Barat',
    is_active: true,
  },
];
