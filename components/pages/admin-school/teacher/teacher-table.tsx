'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { User } from '@/types/user';

interface TeacherTableProps {
  teachers: User[];
  onEdit: (teacher: User) => void;
  onDelete: (teacher: User) => void;
  offset?: number;
}

export function TeacherTable({ teachers, onEdit, onDelete, offset = 0 }: TeacherTableProps) {
  if (teachers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada data guru. Klik tombol &quot;Tambah Guru&quot; untuk menambahkan.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">No</TableHead>
            <TableHead>Nama Lengkap</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
            <TableHead className="w-28 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {teachers.map((teacher, index) => (
            <TableRow key={teacher.user_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-medium">{teacher.full_name}</TableCell>
              <TableCell className="text-muted-foreground">{teacher.email}</TableCell>
              <TableCell className="text-center">
                <Badge variant={teacher.is_active ? 'default' : 'secondary'}>{teacher.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(teacher)} title="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onDelete(teacher)} title="Hapus" className="text-destructive hover:text-destructive">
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
