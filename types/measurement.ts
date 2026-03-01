export type IdentifyDecision = 'MATCH' | 'UNKNOWN' | 'AMBIGUOUS';

export type BmiCategory = 'SEVERELY_UNDERWEIGHT' | 'UNDERWEIGHT' | 'NORMAL' | 'OVERWEIGHT' | 'OBESE';

export interface Measurement {
  id: string;
  session_id: string;
  school_id: string;
  device_id: string;
  class_id: string | null;
  student_id: string | null;

  identify_decision: IdentifyDecision;
  identify_score: number | null;
  identify_margin: number | null;

  height_cm: number | null;
  weight_kg: number;
  bmi_score: number | null;
  bmi_category: BmiCategory | null;

  recorded_at: string;
}

export interface MeasurementSession {
  session_id: string;
  school_id: string;
  class_id: string;
  device_id: string;
  name: string;
  date: string;
  status: 'ACTIVE' | 'COMPLETED';
  created_at: string;
}

export interface CreateSessionPayload {
  name: string;
  date: string;
  device_id: string;
}

export function getBmiCategoryLabel(category: BmiCategory): string {
  switch (category) {
    case 'SEVERELY_UNDERWEIGHT':
      return 'Sangat Kurus';
    case 'UNDERWEIGHT':
      return 'Kurus';
    case 'NORMAL':
      return 'Normal';
    case 'OVERWEIGHT':
      return 'Gemuk';
    case 'OBESE':
      return 'Obesitas';
    default:
      return '-';
  }
}

export function getBmiCategoryVariant(category: BmiCategory): 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'outline' {
  switch (category) {
    case 'NORMAL':
      return 'success';
    case 'UNDERWEIGHT':
    case 'OVERWEIGHT':
      return 'warning';
    case 'SEVERELY_UNDERWEIGHT':
    case 'OBESE':
      return 'destructive';
    default:
      return 'outline';
  }
}

export function getIdentifyDecisionLabel(decision: IdentifyDecision): string {
  switch (decision) {
    case 'MATCH':
      return 'Dikenali';
    case 'UNKNOWN':
      return 'Tidak Dikenal';
    case 'AMBIGUOUS':
      return 'Ambigu';
    default:
      return '-';
  }
}

export function calculateBmi(heightCm: number, weightKg: number): { score: number; category: BmiCategory } {
  const heightM = heightCm / 100;
  const score = weightKg / (heightM * heightM);
  const rounded = Math.round(score * 100) / 100;

  let category: BmiCategory;
  // Using BMI-for-age simplified thresholds for children
  if (rounded < 14) {
    category = 'SEVERELY_UNDERWEIGHT';
  } else if (rounded < 15.5) {
    category = 'UNDERWEIGHT';
  } else if (rounded < 18.5) {
    category = 'NORMAL';
  } else if (rounded < 21) {
    category = 'OVERWEIGHT';
  } else {
    category = 'OBESE';
  }

  return { score: rounded, category };
}
