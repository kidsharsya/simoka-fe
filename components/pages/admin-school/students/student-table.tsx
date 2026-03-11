'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
import { Class } from '@/types/class';
import { Student, getGenderLabel } from '@/types/student';

interface StudentTableProps {
  students: Student[];
  classes: Class[];
  offset: number;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

function getClassName(classId: string, classes: Class[]): string {
  return classes.find((c) => c.class_id === classId)?.name ?? '-';
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function StudentTable({ students, classes, offset, onEdit, onDelete }: StudentTableProps) {
  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada data siswa. Klik tombol &quot;Tambah Siswa&quot; untuk menambahkan.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">No</TableHead>
            <TableHead>NISN</TableHead>
            <TableHead>Nama Lengkap</TableHead>
            <TableHead>Kelas</TableHead>
            <TableHead className="w-28">Jenis Kelamin</TableHead>
            <TableHead>Tanggal Lahir</TableHead>
            <TableHead className="w-28 text-center">Face Template</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
            <TableHead className="w-28 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student, index) => (
            <TableRow key={student.student_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-mono text-sm">{student.nisn}</TableCell>
              <TableCell className="font-medium">{student.full_name}</TableCell>
              <TableCell className="text-muted-foreground">{getClassName(student.class_id, classes)}</TableCell>
              <TableCell className="text-muted-foreground">{getGenderLabel(student.gender)}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(student.birth_date)}</TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1.5">
                  {student.has_face_template ? <UserCheck className="size-4 text-green-600" /> : <UserX className="size-4 text-muted-foreground" />}
                  <span className="text-sm text-muted-foreground">{student.face_template_count ?? 0}</span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <Badge variant={student.is_active ? 'default' : 'secondary'}>{student.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(student)} title="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onDelete(student)} title="Hapus" className="text-destructive hover:text-destructive">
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
