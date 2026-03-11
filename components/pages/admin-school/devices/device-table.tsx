'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Device } from '@/types/device';

interface DeviceTableProps {
  devices: Device[];
  offset: number;
}

function formatLastSeen(dateStr: string | null): string {
  if (!dateStr) return 'Belum pernah';
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function DeviceTable({ devices, offset }: DeviceTableProps) {
  if (devices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada perangkat terdaftar di sekolah Anda.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">No</TableHead>
            <TableHead>Label</TableHead>
            <TableHead>Terakhir Aktif</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.map((device, index) => (
            <TableRow key={device.device_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-medium">{device.label}</TableCell>
              <TableCell className="text-muted-foreground">{formatLastSeen(device.last_seen_at)}</TableCell>
              <TableCell className="text-center">
                <Badge variant={device.is_active ? 'default' : 'secondary'}>{device.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
