'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff } from 'lucide-react';
import { Device } from '@/types/device';

interface DeviceSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: Device[];
}

export function DeviceSelectionDialog({ open, onOpenChange, devices }: DeviceSelectionDialogProps) {
  const router = useRouter();
  const [selectedDeviceId, setSelectedDeviceId] = useState('');

  const onlineDevices = devices.filter((d) => d.type === 'FACE_RECOGNITION' && d.status === 'ONLINE');

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setSelectedDeviceId('');
    }
    onOpenChange(nextOpen);
  }

  function handleStart() {
    if (!selectedDeviceId) return;
    handleOpenChange(false);
    router.push(`/teacher/students/face-registration?device=${selectedDeviceId}`);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrasi Wajah</DialogTitle>
          <DialogDescription>Pilih perangkat IoT yang akan digunakan untuk registrasi wajah siswa.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Perangkat Tersedia</Label>
            {onlineDevices.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                <WifiOff className="text-muted-foreground mb-2 size-8" />
                <p className="text-muted-foreground text-sm">Tidak ada perangkat Face Recognition yang online saat ini.</p>
              </div>
            ) : (
              <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih perangkat" />
                </SelectTrigger>
                <SelectContent>
                  {onlineDevices.map((device) => (
                    <SelectItem key={device.device_id} value={device.device_id}>
                      <div className="flex items-center gap-2">
                        <Wifi className="size-3 text-green-500" />
                        {device.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {selectedDeviceId && (
            <div className="rounded-lg border bg-muted/50 p-3 text-sm">
              <p className="text-muted-foreground">
                Perangkat: <span className="font-medium text-foreground">{onlineDevices.find((d) => d.device_id === selectedDeviceId)?.name}</span>
              </p>
              <p className="text-muted-foreground mt-1">
                Status:{' '}
                <Badge variant="default" className="bg-green-600 hover:bg-green-700 ml-1">
                  Online
                </Badge>
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleStart} disabled={!selectedDeviceId}>
            Mulai Registrasi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
