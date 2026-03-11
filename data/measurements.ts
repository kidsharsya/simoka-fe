import { Measurement, calculateBmi, IdentifyDecision } from '@/types/measurement';

// Compact format: [studentId, heightCm, weightKg, decision, score, margin]
type Entry = [string, number, number, IdentifyDecision, number, number];

interface SessionData {
  id: string;
  schoolId: string;
  classId: string;
  deviceId: string;
  date: string;
  startHour: number;
  entries: Entry[];
}

// ─── Realistic growth data across 6 months for s1/c1 (10 students) ───
// Key stories:
//   st19 Rizky   : UNDERWEIGHT → NORMAL (success!)
//   st26 Anisa   : UNDERWEIGHT throughout (improving slowly)
//   st28 Cantika : SEVERELY_UNDERWEIGHT → UNDERWEIGHT (progress, absent Dec)
//   st27 Bagus   : OVERWEIGHT (stable, slight improvement Feb)
//   st31 Galih   : OBESE (decreasing trend — intervention working)
//   Others       : NORMAL and stable

const sessionData: SessionData[] = [
  // ── s1/c1: September 2025 ──
  {
    id: 'ms2',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2025-09-16',
    startHour: 8,
    entries: [
      ['st16', 116.2, 21.0, 'MATCH', 0.951, 0.321],
      ['st17', 119.0, 23.0, 'MATCH', 0.932, 0.291],
      ['st19', 113.5, 19.8, 'MATCH', 0.891, 0.213],
      ['st26', 112.0, 18.3, 'MATCH', 0.912, 0.254],
      ['st27', 120.5, 27.5, 'MATCH', 0.943, 0.302],
      ['st28', 110.5, 16.8, 'UNKNOWN', 0.351, 0.052],
      ['st29', 118.0, 22.5, 'MATCH', 0.882, 0.201],
      ['st30', 115.8, 21.2, 'MATCH', 0.961, 0.351],
      ['st31', 117.0, 30.0, 'MATCH', 0.903, 0.224],
      ['st32', 114.5, 20.5, 'MATCH', 0.874, 0.192],
    ],
  },
  // ── s1/c1: Oktober 2025 ──
  {
    id: 'ms3',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2025-10-14',
    startHour: 8,
    entries: [
      ['st16', 116.8, 21.2, 'MATCH', 0.962, 0.332],
      ['st17', 119.5, 23.2, 'MATCH', 0.941, 0.301],
      ['st19', 114.0, 20.0, 'MATCH', 0.902, 0.231],
      ['st26', 112.5, 18.5, 'MATCH', 0.923, 0.264],
      ['st27', 120.8, 27.8, 'MATCH', 0.952, 0.312],
      ['st28', 111.0, 17.0, 'MATCH', 0.861, 0.182],
      ['st29', 118.5, 22.7, 'MATCH', 0.893, 0.211],
      ['st30', 116.2, 21.4, 'MATCH', 0.971, 0.361],
      ['st31', 117.3, 30.2, 'MATCH', 0.914, 0.244],
      ['st32', 115.0, 20.7, 'MATCH', 0.883, 0.202],
    ],
  },
  // ── s1/c1: November 2025 ──
  {
    id: 'ms4',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2025-11-18',
    startHour: 8,
    entries: [
      ['st16', 117.3, 21.5, 'MATCH', 0.953, 0.322],
      ['st17', 120.0, 23.5, 'MATCH', 0.934, 0.282],
      ['st19', 114.4, 20.5, 'MATCH', 0.911, 0.242],
      ['st26', 112.9, 18.8, 'MATCH', 0.931, 0.271],
      ['st27', 121.2, 28.0, 'AMBIGUOUS', 0.621, 0.063],
      ['st28', 111.4, 17.5, 'MATCH', 0.872, 0.193],
      ['st29', 119.0, 23.0, 'MATCH', 0.901, 0.222],
      ['st30', 116.7, 21.6, 'MATCH', 0.963, 0.342],
      ['st31', 117.7, 30.5, 'MATCH', 0.922, 0.253],
      ['st32', 115.3, 20.9, 'MATCH', 0.892, 0.212],
    ],
  },
  // ── s1/c1: Desember 2025 (st28 absent) ──
  {
    id: 'ms5',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2025-12-09',
    startHour: 8,
    entries: [
      ['st16', 117.8, 21.8, 'MATCH', 0.964, 0.333],
      ['st17', 120.5, 23.8, 'MATCH', 0.942, 0.292],
      ['st19', 114.8, 20.8, 'MATCH', 0.921, 0.252],
      ['st26', 113.3, 19.0, 'MATCH', 0.941, 0.281],
      ['st27', 121.5, 28.3, 'MATCH', 0.933, 0.272],
      // st28 sakit, tidak hadir
      ['st29', 119.4, 23.2, 'MATCH', 0.912, 0.232],
      ['st30', 117.0, 21.8, 'MATCH', 0.972, 0.352],
      ['st31', 118.0, 30.3, 'MATCH', 0.931, 0.262],
      ['st32', 115.7, 21.0, 'MATCH', 0.901, 0.222],
    ],
  },
  // ── s1/c1: Januari 2026 ──
  {
    id: 'ms1',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2026-01-20',
    startHour: 8,
    entries: [
      ['st16', 118.5, 22.3, 'MATCH', 0.951, 0.324],
      ['st17', 121.0, 24.1, 'MATCH', 0.923, 0.289],
      ['st19', 115.2, 20.8, 'MATCH', 0.887, 0.213],
      ['st26', 113.8, 19.3, 'MATCH', 0.932, 0.273],
      ['st27', 122.0, 28.5, 'MATCH', 0.944, 0.303],
      ['st28', 112.2, 18.0, 'MATCH', 0.881, 0.203],
      ['st29', 120.0, 23.5, 'MATCH', 0.902, 0.223],
      ['st30', 117.5, 22.0, 'MATCH', 0.963, 0.343],
      ['st31', 118.4, 30.0, 'MATCH', 0.924, 0.254],
      ['st32', 116.0, 21.2, 'MATCH', 0.893, 0.214],
    ],
  },
  // ── s1/c1: Februari 2026 ──
  {
    id: 'ms6',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c1',
    deviceId: 'd3',
    date: '2026-02-17',
    startHour: 8,
    entries: [
      ['st16', 119.0, 22.5, 'MATCH', 0.963, 0.334],
      ['st17', 121.5, 24.3, 'MATCH', 0.954, 0.314],
      ['st19', 115.7, 21.0, 'MATCH', 0.903, 0.233],
      ['st26', 114.2, 19.6, 'MATCH', 0.943, 0.283],
      ['st27', 122.5, 28.2, 'MATCH', 0.934, 0.274],
      ['st28', 112.6, 18.3, 'MATCH', 0.892, 0.213],
      ['st29', 120.4, 23.7, 'MATCH', 0.913, 0.234],
      ['st30', 118.0, 22.3, 'MATCH', 0.974, 0.354],
      ['st31', 118.8, 29.8, 'MATCH', 0.933, 0.264],
      ['st32', 116.5, 21.5, 'MATCH', 0.904, 0.224],
    ],
  },
  // ── s1/c2: Oktober 2025 ──
  {
    id: 'ms7',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c2',
    deviceId: 'd3',
    date: '2025-10-15',
    startHour: 9,
    entries: [
      ['st18', 118.0, 22.0, 'MATCH', 0.942, 0.302],
      ['st20', 116.5, 21.5, 'MATCH', 0.921, 0.271],
      ['st33', 121.0, 24.0, 'MATCH', 0.901, 0.231],
      ['st34', 115.5, 20.0, 'MATCH', 0.933, 0.282],
      ['st35', 123.0, 26.5, 'MATCH', 0.912, 0.242],
      ['st36', 114.0, 19.5, 'MATCH', 0.893, 0.203],
      ['st37', 119.5, 23.5, 'MATCH', 0.952, 0.312],
    ],
  },
  // ── s1/c2: Desember 2025 ──
  {
    id: 'ms8',
    schoolId: '11111111-1111-4111-8111-111111111111',
    classId: 'c2',
    deviceId: 'd3',
    date: '2025-12-10',
    startHour: 9,
    entries: [
      ['st18', 119.0, 22.5, 'MATCH', 0.953, 0.312],
      ['st20', 117.3, 21.8, 'MATCH', 0.932, 0.281],
      ['st33', 121.8, 24.3, 'MATCH', 0.913, 0.241],
      ['st34', 116.2, 20.4, 'MATCH', 0.944, 0.292],
      ['st35', 123.8, 27.0, 'MATCH', 0.923, 0.252],
      ['st36', 114.8, 19.8, 'MATCH', 0.904, 0.213],
      ['st37', 120.3, 23.8, 'MATCH', 0.962, 0.322],
    ],
  },
  // ── s1/c2: Februari 2026 ──
  {
    id: 'ms9',
    schoolId: 's1',
    classId: 'c2',
    deviceId: 'd3',
    date: '2026-02-18',
    startHour: 9,
    entries: [
      ['st18', 120.0, 23.0, 'MATCH', 0.964, 0.323],
      ['st20', 118.0, 22.2, 'MATCH', 0.943, 0.291],
      ['st33', 122.5, 24.6, 'MATCH', 0.924, 0.251],
      ['st34', 117.0, 20.8, 'MATCH', 0.955, 0.302],
      ['st35', 124.5, 27.5, 'MATCH', 0.934, 0.262],
      ['st36', 115.5, 20.2, 'UNKNOWN', 0.281, 0.041],
      ['st37', 121.0, 24.2, 'MATCH', 0.973, 0.333],
    ],
  },
];

// ─── Generate Measurement objects from compact data ───
const rawEntries = sessionData.flatMap((s) =>
  s.entries.map(([studentId, height, weight, decision, score, margin], i) => ({
    sessionId: s.id,
    schoolId: s.schoolId,
    deviceId: s.deviceId,
    classId: s.classId,
    studentId,
    height,
    weight,
    decision,
    score,
    margin,
    recordedAt: `${s.date}T${String(s.startHour).padStart(2, '0')}:${String(5 + i * 5).padStart(2, '0')}:00Z`,
  })),
);

export const initialMeasurements: Measurement[] = rawEntries.map((r, idx) => {
  const bmi = calculateBmi(r.height, r.weight);
  return {
    id: `m${idx + 1}`,
    session_id: r.sessionId,
    school_id: r.schoolId,
    device_id: r.deviceId,
    class_id: r.classId,
    student_id: r.studentId,
    identify_decision: r.decision,
    identify_score: r.score,
    identify_margin: r.margin,
    height_cm: r.height,
    weight_kg: r.weight,
    bmi_score: bmi.score,
    bmi_category: bmi.category,
    recorded_at: r.recordedAt,
  };
});
