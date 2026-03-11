'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { User } from '@/types/user';
import { Class } from '@/types/class';

interface ClassTableProps {
  classes: Class[];
  teachers: User[];
  onEdit: (classData: Class) => void;
  onDelete: (classData: Class) => void;
  offset?: number;
}

function getTeacherName(teacherId: string | null, teachers: User[]): string {
  if (!teacherId) return '-';
  return teachers.find((t) => t.user_id === teacherId)?.full_name ?? '-';
}

export function ClassTable({ classes, teachers, onEdit, onDelete, offset = 0 }: ClassTableProps) {
  if (classes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada data kelas. Klik tombol &quot;Tambah Kelas&quot; untuk menambahkan.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">No</TableHead>
            <TableHead>Nama Kelas</TableHead>
            <TableHead>Tahun Ajaran</TableHead>
            <TableHead>Wali Kelas</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
            <TableHead className="w-28 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {classes.map((cls, index) => (
            <TableRow key={cls.class_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-medium">{cls.name}</TableCell>
              <TableCell className="text-muted-foreground">{cls.academic_year}</TableCell>
              <TableCell className="text-muted-foreground">{getTeacherName(cls.homeroom_teacher_id, teachers)}</TableCell>
              <TableCell className="text-center">
                <Badge variant={cls.is_active ? 'default' : 'secondary'}>{cls.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(cls)} title="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onDelete(cls)} title="Hapus" className="text-destructive hover:text-destructive">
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
