'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClassTable, ClassFormDialog, DeleteClassDialog } from '@/components/pages/admin-school/classes';
import { getCurrentUser } from '@/lib/auth';
import { users as allUsers } from '@/data/users';
import { initialClasses } from '@/data/classes';
import { Class, CreateClassPayload } from '@/types/class';

export default function ClassPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const schoolClasses = initialClasses.filter((c) => c.school_id === schoolId);
  const schoolTeachers = allUsers.filter((u) => u.role === 'TEACHER' && u.school_id === schoolId && u.is_active);

  const [classes, setClasses] = useState<Class[]>(schoolClasses);

  const [formOpen, setFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingClass, setDeletingClass] = useState<Class | null>(null);

  function handleCreate(data: CreateClassPayload) {
    const newClass: Class = {
      class_id: `c${Date.now()}`,
      school_id: data.school_id,
      homeroom_teacher_id: data.homeroom_teacher_id,
      name: data.name,
      academic_year: data.academic_year,
      is_active: true,
    };
    setClasses((prev) => [...prev, newClass]);
  }

  function handleEdit(data: CreateClassPayload) {
    if (!editingClass) return;
    setClasses((prev) =>
      prev.map((c) =>
        c.class_id === editingClass.class_id
          ? {
              ...c,
              name: data.name,
              academic_year: data.academic_year,
              homeroom_teacher_id: data.homeroom_teacher_id,
            }
          : c,
      ),
    );
  }

  function handleDelete(classId: string) {
    setClasses((prev) => prev.filter((c) => c.class_id !== classId));
  }

  function openCreateDialog() {
    setEditingClass(null);
    setFormOpen(true);
  }

  function openEditDialog(classData: Class) {
    setEditingClass(classData);
    setFormOpen(true);
  }

  function openDeleteDialog(classData: Class) {
    setDeletingClass(classData);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Kelas</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar kelas yang terdaftar di sekolah Anda</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Kelas
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Kelas ({classes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <ClassTable classes={classes} teachers={schoolTeachers} onEdit={openEditDialog} onDelete={openDeleteDialog} />
        </CardContent>
      </Card>

      <ClassFormDialog open={formOpen} onOpenChange={setFormOpen} classData={editingClass} schoolId={schoolId} teachers={schoolTeachers} onSubmit={editingClass ? handleEdit : handleCreate} />

      <DeleteClassDialog open={deleteOpen} onOpenChange={setDeleteOpen} classData={deletingClass} onConfirm={handleDelete} />
    </div>
  );
}
