export interface School {
  school_id: string;
  name: string;
  address: string;
  is_active: boolean;
}

export interface CreateSchoolPayload {
  name: string;
  address: string;
}

export interface UpdateSchoolPayload {
  name: string;
  address: string;
  is_active: boolean;
}
