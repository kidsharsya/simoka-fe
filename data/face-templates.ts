import { FaceTemplate } from '@/types/face-template';

export const initialFaceTemplates: FaceTemplate[] = [
  {
    id: 'ft1',
    school_id: '11111111-1111-4111-8111-111111111111',
    student_id: 'st16',
    model_version: 'v1.0',
    embedding: Array(512).fill(0.01),
    is_active: true,
    created_at: '2026-01-15T08:30:00Z',
  },
  {
    id: 'ft2',
    school_id: '11111111-1111-4111-8111-111111111111',
    student_id: 'st17',
    model_version: 'v1.0',
    embedding: Array(512).fill(0.02),
    is_active: true,
    created_at: '2026-01-15T08:35:00Z',
  },
  {
    id: 'ft3',
    school_id: 's2',
    student_id: 'st1',
    model_version: 'v1.0',
    embedding: Array(512).fill(0.03),
    is_active: true,
    created_at: '2026-01-20T09:00:00Z',
  },
  {
    id: 'ft4',
    school_id: 's2',
    student_id: 'st2',
    model_version: 'v1.0',
    embedding: Array(512).fill(0.04),
    is_active: true,
    created_at: '2026-01-20T09:05:00Z',
  },
  {
    id: 'ft5',
    school_id: 's2',
    student_id: 'st3',
    model_version: 'v1.0',
    embedding: Array(512).fill(0.05),
    is_active: true,
    created_at: '2026-01-20T09:10:00Z',
  },
];
