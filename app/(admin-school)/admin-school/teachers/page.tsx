'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { TeacherTable, TeacherFormDialog, DeleteTeacherDialog } from '@/components/pages/admin-school/teacher';
import { getCurrentUser } from '@/lib/auth';
import { getUsers, createUser, updateUser, deleteUser } from '@/lib/users';
import { User, CreateUserPayload, UpdateUserPayload } from '@/types/user';

const LIMIT = 20;

export default function TeachersPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const [teachers, setTeachers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<User | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchTeachers(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getUsers(LIMIT, currentOffset, { role: 'TEACHER', school_id: schoolId });
      setTeachers(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (schoolId) fetchTeachers(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, schoolId]);

  async function handleCreate(data: CreateUserPayload) {
    setFormLoading(true);
    try {
      await createUser({ ...data, role: 'TEACHER', school_id: schoolId });
      setFormOpen(false);
      setOffset(0);
      await fetchTeachers(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: UpdateUserPayload) {
    if (!editingTeacher) return;
    setFormLoading(true);
    try {
      await updateUser(editingTeacher.user_id, data);
      setFormOpen(false);
      await fetchTeachers();
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(userId: string) {
    setDeleteLoading(true);
    try {
      await deleteUser(userId);
      setDeleteOpen(false);
      await fetchTeachers();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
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
          <CardTitle>Daftar Guru ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <TeacherTable teachers={teachers} onEdit={openEditDialog} onDelete={openDeleteDialog} offset={offset} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <TeacherFormDialog open={formOpen} onOpenChange={setFormOpen} teacher={editingTeacher} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteTeacherDialog open={deleteOpen} onOpenChange={setDeleteOpen} teacher={deletingTeacher} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
