export type DeviceStatus = 'ONLINE' | 'OFFLINE';
export type DeviceType = 'FACE_RECOGNITION' | 'MEASUREMENT';

export interface Device {
  device_id: string;
  school_id: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  last_seen: string;
}
