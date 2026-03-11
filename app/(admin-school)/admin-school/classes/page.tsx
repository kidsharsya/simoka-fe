'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { ClassTable, ClassFormDialog, DeleteClassDialog } from '@/components/pages/admin-school/classes';
import { getCurrentUser } from '@/lib/auth';
import { getActiveClasses, createClass, updateClass, deleteClass } from '@/lib/classes';
import { useTeacherOptions } from '@/hooks/use-teacher-options';
import { Class, CreateClassPayload, UpdateClassPayload } from '@/types/class';

const LIMIT = 20;

export default function ClassPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const { teachers, loading: teachersLoading } = useTeacherOptions(schoolId);

  const [classes, setClasses] = useState<Class[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingClass, setDeletingClass] = useState<Class | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchClasses(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getActiveClasses(schoolId, LIMIT, currentOffset);
      setClasses(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (schoolId) fetchClasses(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, schoolId]);

  async function handleCreate(data: CreateClassPayload) {
    setFormLoading(true);
    try {
      await createClass({ ...data, school_id: schoolId });
      setFormOpen(false);
      setOffset(0);
      await fetchClasses(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: UpdateClassPayload) {
    if (!editingClass) return;
    setFormLoading(true);
    try {
      await updateClass(editingClass.class_id, data);
      setFormOpen(false);
      await fetchClasses();
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(classId: string) {
    setDeleteLoading(true);
    try {
      await deleteClass(classId);
      setDeleteOpen(false);
      await fetchClasses();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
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
          <CardTitle>Daftar Kelas ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || teachersLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <ClassTable classes={classes} teachers={teachers} onEdit={openEditDialog} onDelete={openDeleteDialog} offset={offset} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <ClassFormDialog open={formOpen} onOpenChange={setFormOpen} classData={editingClass} teachers={teachers} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteClassDialog open={deleteOpen} onOpenChange={setDeleteOpen} classData={deletingClass} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
