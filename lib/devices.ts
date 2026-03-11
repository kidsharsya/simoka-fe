'use client';

import { apiFetch } from '@/lib/api';
import { Device, ProvisionDevicePayload, UpdateDevicePayload } from '@/types/device';

export interface DeviceListResponse {
  items: Device[];
  total: number;
  limit: number;
  offset: number;
}

export async function getDevices(limit = 20, offset = 0): Promise<DeviceListResponse> {
  return apiFetch<DeviceListResponse>(`/api/devices?limit=${limit}&offset=${offset}`);
}

export async function getSchoolDevices(schoolId: string, limit = 20, offset = 0): Promise<DeviceListResponse> {
  return apiFetch<DeviceListResponse>(`/api/schools/${encodeURIComponent(schoolId)}/devices?limit=${limit}&offset=${offset}`);
}

export async function getDeviceById(deviceId: string): Promise<Device> {
  return apiFetch<Device>(`/api/devices/${encodeURIComponent(deviceId)}`);
}

export async function provisionDevice(data: ProvisionDevicePayload): Promise<Device> {
  return apiFetch<Device>('/api/devices/provision', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateDevice(deviceId: string, data: UpdateDevicePayload): Promise<Device> {
  return apiFetch<Device>(`/api/devices/${encodeURIComponent(deviceId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteDevice(deviceId: string): Promise<void> {
  await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, {
    method: 'DELETE',
  });
}
