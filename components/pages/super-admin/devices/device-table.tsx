'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { Device } from '@/types/device';
import { School } from '@/types/school';

interface DeviceTableProps {
  devices: Device[];
  schools: School[];
  offset: number;
  onEdit: (device: Device) => void;
  onDelete: (device: Device) => void;
}

function getSchoolName(schoolId: string, schools: School[]): string {
  return schools.find((s) => s.school_id === schoolId)?.name ?? '-';
}

function formatLastSeen(dateStr: string | null): string {
  if (!dateStr) return 'Belum pernah';
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function DeviceTable({ devices, schools, offset, onEdit, onDelete }: DeviceTableProps) {
  if (devices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada perangkat terdaftar. Klik tombol &quot;Tambah Perangkat&quot; untuk menambahkan.</p>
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
            <TableHead>Sekolah</TableHead>
            <TableHead>Terakhir Aktif</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
            <TableHead className="w-28 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.map((device, index) => (
            <TableRow key={device.device_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-medium">{device.label}</TableCell>
              <TableCell className="text-muted-foreground">{getSchoolName(device.school_id, schools)}</TableCell>
              <TableCell className="text-muted-foreground">{formatLastSeen(device.last_seen_at)}</TableCell>
              <TableCell className="text-center">
                <Badge variant={device.is_active ? 'default' : 'secondary'}>{device.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(device)} title="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onDelete(device)} title="Hapus" className="text-destructive hover:text-destructive">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
