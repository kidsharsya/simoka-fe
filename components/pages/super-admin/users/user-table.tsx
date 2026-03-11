'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { User } from '@/types/user';
import { School } from '@/types/school';
import { getRoleLabel } from './user-form-dialog';

interface UserTableProps {
  users: User[];
  schools: School[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  offset?: number;
}

function getSchoolName(schoolId: string | null, schools: School[]): string {
  if (!schoolId) return '-';
  return schools.find((s) => s.school_id === schoolId)?.name ?? '-';
}

function getRoleBadgeVariant(role: string): 'default' | 'secondary' | 'outline' {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'default';
    case 'SCHOOL_ADMIN':
      return 'secondary';
    case 'TEACHER':
      return 'outline';
    default:
      return 'outline';
  }
}

export function UserTable({ users, schools, onEdit, onDelete, offset = 0 }: UserTableProps) {
  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Belum ada data pengguna. Klik tombol &quot;Tambah Pengguna&quot; untuk menambahkan.</p>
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
            <TableHead>Role</TableHead>
            <TableHead>Sekolah</TableHead>
            <TableHead className="w-24 text-center">Status</TableHead>
            <TableHead className="w-28 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user, index) => (
            <TableRow key={user.user_id}>
              <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
              <TableCell className="font-medium">{user.full_name}</TableCell>
              <TableCell className="text-muted-foreground">{user.email}</TableCell>
              <TableCell>
                <Badge variant={getRoleBadgeVariant(user.role)}>{getRoleLabel(user.role)}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{getSchoolName(user.school_id, schools)}</TableCell>
              <TableCell className="text-center">
                <Badge variant={user.is_active ? 'default' : 'secondary'}>{user.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(user)} title="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onDelete(user)} title="Hapus" className="text-destructive hover:text-destructive">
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
