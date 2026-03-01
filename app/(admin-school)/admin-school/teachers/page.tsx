'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TeacherTable, TeacherFormDialog, DeleteTeacherDialog } from '@/components/pages/admin-school/teacher';
import { getCurrentUser } from '@/lib/auth';
import { users as allUsers, User } from '@/data/users';
import { CreateTeacherPayload } from '@/types/user';

export default function TeachersPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const initialTeachers = allUsers.filter((u) => u.role === 'TEACHER' && u.school_id === schoolId);

  const [teachers, setTeachers] = useState<User[]>(initialTeachers);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<User | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState<User | null>(null);

  function handleCreate(data: CreateTeacherPayload) {
    const newTeacher: User = {
      id: `t${Date.now()}`,
      school_id: schoolId,
      class_id: null,
      username: data.email.split('@')[0],
      email: data.email,
      full_name: data.full_name,
      password: data.password,
      role: 'TEACHER',
      is_active: true,
    };
    setTeachers((prev) => [...prev, newTeacher]);
  }

  function handleEdit(data: CreateTeacherPayload) {
    if (!editingTeacher) return;
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === editingTeacher.id
          ? {
              ...t,
              full_name: data.full_name,
              email: data.email,
              ...(data.password ? { password: data.password } : {}),
            }
          : t,
      ),
    );
  }

  function handleDelete(userId: string) {
    setTeachers((prev) => prev.filter((t) => t.id !== userId));
  }

  function openCreateDialog() {
    setEditingTeacher(null);
    setFormOpen(true);
  }

  function openEditDialog(teacher: User) {
    setEditingTeacher(teacher);
    setFormOpen(true);
  }

  function openDeleteDialog(teacher: User) {
    setDeletingTeacher(teacher);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Guru</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar guru yang terdaftar di sekolah Anda</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Guru
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Guru ({teachers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <TeacherTable teachers={teachers} onEdit={openEditDialog} onDelete={openDeleteDialog} />
        </CardContent>
      </Card>

      <TeacherFormDialog open={formOpen} onOpenChange={setFormOpen} teacher={editingTeacher} onSubmit={editingTeacher ? handleEdit : handleCreate} />

      <DeleteTeacherDialog open={deleteOpen} onOpenChange={setDeleteOpen} teacher={deletingTeacher} onConfirm={handleDelete} />
    </div>
  );
}
