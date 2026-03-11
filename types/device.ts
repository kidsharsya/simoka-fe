export type DeviceStatus = 'ONLINE' | 'OFFLINE';
export type DeviceType = 'FACE_RECOGNITION' | 'MEASUREMENT';

export interface Device {
  device_id: string;
  school_id: string;
  label: string;
  is_active: boolean;
  last_seen_at: string | null;
  // Legacy fields used by dummy data (teacher pages)
  name?: string;
  type?: DeviceType;
  status?: DeviceStatus;
  last_seen?: string;
}

export interface ProvisionDevicePayload {
  school_id: string;
  label: string;
}

export interface UpdateDevicePayload {
  school_id?: string;
  label?: string;
  is_active?: boolean;
}
