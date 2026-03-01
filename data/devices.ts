import { Device } from '@/types/device';

export const initialDevices: Device[] = [
  {
    device_id: 'd1',
    school_id: 's1',
    name: 'Kamera FR Ruang Kelas 1A',
    type: 'FACE_RECOGNITION',
    status: 'ONLINE',
    last_seen: '2026-03-02T07:00:00Z',
  },
  {
    device_id: 'd2',
    school_id: 's1',
    name: 'Kamera FR Ruang UKS',
    type: 'FACE_RECOGNITION',
    status: 'OFFLINE',
    last_seen: '2026-02-28T15:30:00Z',
  },
  {
    device_id: 'd3',
    school_id: 's1',
    name: 'IOT 01 - Alat Ukur TB/BB',
    type: 'MEASUREMENT',
    status: 'ONLINE',
    last_seen: '2026-03-02T07:05:00Z',
  },
  {
    device_id: 'd4',
    school_id: 's2',
    name: 'Kamera FR Lantai 1',
    type: 'FACE_RECOGNITION',
    status: 'ONLINE',
    last_seen: '2026-03-02T06:50:00Z',
  },
  {
    device_id: 'd5',
    school_id: 's2',
    name: 'Kamera FR Lantai 2',
    type: 'FACE_RECOGNITION',
    status: 'ONLINE',
    last_seen: '2026-03-02T06:55:00Z',
  },
  {
    device_id: 'd6',
    school_id: 's2',
    name: 'Alat Ukur TB/BB',
    type: 'MEASUREMENT',
    status: 'OFFLINE',
    last_seen: '2026-02-25T10:00:00Z',
  },
];
