export interface FaceTemplate {
  id: string;
  school_id: string;
  student_id: string;
  model_version: string;
  embedding: number[];
  is_active: boolean;
  created_at: string;
}

export interface CreateFaceTemplatePayload {
  school_id: string;
  student_id: string;
  model_version: string;
}
