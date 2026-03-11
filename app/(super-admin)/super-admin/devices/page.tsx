'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { DeviceTable, DeviceFormDialog, DeleteDeviceDialog } from '@/components/pages/super-admin/devices';
import { getDevices, provisionDevice, updateDevice, deleteDevice } from '@/lib/devices';
import { useSchoolOptions } from '@/hooks/use-school-options';
import { Device, ProvisionDevicePayload, UpdateDevicePayload } from '@/types/device';

const LIMIT = 20;

export default function DevicesPage() {
  const { schools, loading: schoolsLoading } = useSchoolOptions();

  const [devices, setDevices] = useState<Device[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingDevice, setDeletingDevice] = useState<Device | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchDevices(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getDevices(LIMIT, currentOffset);
      setDevices(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDevices(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  async function handleCreate(data: ProvisionDevicePayload) {
    setFormLoading(true);
    try {
      await provisionDevice(data);
      setFormOpen(false);
      setOffset(0);
      await fetchDevices(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: UpdateDevicePayload) {
    if (!editingDevice) return;
    setFormLoading(true);
    try {
      await updateDevice(editingDevice.device_id, data);
      setFormOpen(false);
      await fetchDevices();
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(deviceId: string) {
    setDeleteLoading(true);
    try {
      await deleteDevice(deviceId);
      setDeleteOpen(false);
      await fetchDevices();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
  }

  function openCreateDialog() {
    setEditingDevice(null);
    setFormOpen(true);
  }

  function openEditDialog(device: Device) {
    setEditingDevice(device);
    setFormOpen(true);
  }

  function openDeleteDialog(device: Device) {
    setDeletingDevice(device);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Perangkat IOT</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar perangkat IOT yang terdaftar dalam sistem SIMOKA</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Perangkat
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Perangkat ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || schoolsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <DeviceTable devices={devices} schools={schools} offset={offset} onEdit={openEditDialog} onDelete={openDeleteDialog} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <DeviceFormDialog open={formOpen} onOpenChange={setFormOpen} device={editingDevice} schools={schools} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteDeviceDialog open={deleteOpen} onOpenChange={setDeleteOpen} device={deletingDevice} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
