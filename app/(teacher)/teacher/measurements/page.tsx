'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Activity, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { initialDevices } from '@/data/devices';
import { Device } from '@/types/device';

export default function MeasurementPage() {
  const router = useRouter();
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const measurementDevices = initialDevices.filter((d) => d.school_id === schoolId && d.type === 'MEASUREMENT');
  const onlineDevices = measurementDevices.filter((d) => d.status === 'ONLINE');

  const [sessionName, setSessionName] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; date?: string; device?: string }>({});

  function validate(): boolean {
    const newErrors: { name?: string; date?: string; device?: string } = {};

    if (!sessionName.trim()) {
      newErrors.name = 'Nama sesi wajib diisi';
    }

    if (!sessionDate) {
      newErrors.date = 'Tanggal wajib diisi';
    }

    if (!selectedDeviceId) {
      newErrors.device = 'Perangkat wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleStartSession(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setIsConnecting(true);

    // Simulate connecting to IoT device
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const params = new URLSearchParams({
      device: selectedDeviceId,
      name: sessionName.trim(),
      date: sessionDate,
    });

    router.push(`/teacher/measurements/live?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Sesi Pengukuran</h1>
        <p className="text-muted-foreground mt-1 text-sm">Buat sesi pengukuran tinggi dan berat badan siswa</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="size-5" />
                Mulai Sesi Pengukuran Baru
              </CardTitle>
              <CardDescription>Isi detail sesi pengukuran lalu hubungkan ke perangkat IoT untuk memulai.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStartSession} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="session-name">Nama Sesi</Label>
                  <Input id="session-name" placeholder="Contoh: Pengukuran Semester 2 - Kelas 1A" value={sessionName} onChange={(e) => setSessionName(e.target.value)} disabled={isConnecting} aria-invalid={!!errors.name} />
                  {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session-date">Tanggal Pengukuran</Label>
                  <Input id="session-date" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} disabled={isConnecting} aria-invalid={!!errors.date} />
                  {errors.date && <p className="text-destructive text-sm">{errors.date}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Perangkat IoT</Label>
                  {onlineDevices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
                      <WifiOff className="text-muted-foreground mb-2 size-8" />
                      <p className="text-muted-foreground text-sm">Tidak ada perangkat pengukuran yang online saat ini.</p>
                      <p className="text-muted-foreground text-xs mt-1">Pastikan perangkat IoT dinyalakan dan terhubung ke jaringan.</p>
                    </div>
                  ) : (
                    <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId} disabled={isConnecting}>
                      <SelectTrigger className="w-full" aria-invalid={!!errors.device}>
                        <SelectValue placeholder="Pilih perangkat pengukuran" />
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
                  {errors.device && <p className="text-destructive text-sm">{errors.device}</p>}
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

                <Button type="submit" className="w-full" disabled={isConnecting || onlineDevices.length === 0}>
                  {isConnecting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Menyambungkan ke Perangkat...
                    </>
                  ) : (
                    <>
                      <Activity className="size-4" />
                      Mulai Sesi Pengukuran
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Perangkat Pengukuran</CardTitle>
              <CardDescription>Status perangkat IoT di sekolah Anda</CardDescription>
            </CardHeader>
            <CardContent>
              {measurementDevices.length === 0 ? (
                <p className="text-muted-foreground text-sm">Belum ada perangkat pengukuran terdaftar.</p>
              ) : (
                <div className="space-y-3">
                  {measurementDevices.map((device) => (
                    <div key={device.device_id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">{device.name}</p>
                        <p className="text-muted-foreground text-xs">
                          Terakhir aktif: {device.last_seen ? new Date(device.last_seen).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                        </p>
                      </div>
                      {device.status === 'ONLINE' ? (
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                          <Wifi className="size-3 mr-1" />
                          Online
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <WifiOff className="size-3 mr-1" />
                          Offline
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
