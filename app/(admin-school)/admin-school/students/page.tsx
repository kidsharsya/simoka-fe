'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { StudentTable, StudentFormDialog, DeleteStudentDialog } from '@/components/pages/admin-school/students';
import { getCurrentUser } from '@/lib/auth';
import { getActiveStudents, createStudent, updateStudent, deleteStudent } from '@/lib/students';
import { useClassOptions } from '@/hooks/use-class-options';
import { Student, CreateStudentPayload, UpdateStudentPayload } from '@/types/student';

const LIMIT = 20;

export default function StudentsPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const { classes, loading: classesLoading } = useClassOptions(schoolId);

  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchStudents(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getActiveStudents(schoolId, LIMIT, currentOffset);
      setStudents(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (schoolId) fetchStudents(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, schoolId]);

  async function handleCreate(data: CreateStudentPayload) {
    setFormLoading(true);
    try {
      await createStudent({ ...data, school_id: schoolId });
      setFormOpen(false);
      setOffset(0);
      await fetchStudents(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: UpdateStudentPayload) {
    if (!editingStudent) return;
    setFormLoading(true);
    try {
      await updateStudent(editingStudent.student_id, data);
      setFormOpen(false);
      await fetchStudents();
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(studentId: string) {
    setDeleteLoading(true);
    try {
      await deleteStudent(studentId);
      setDeleteOpen(false);
      await fetchStudents();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
  }

  function openCreateDialog() {
    setEditingStudent(null);
    setFormOpen(true);
  }

  function openEditDialog(student: Student) {
    setEditingStudent(student);
    setFormOpen(true);
  }

  function openDeleteDialog(student: Student) {
    setDeletingStudent(student);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Siswa</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar siswa yang terdaftar di sekolah Anda</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Siswa
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Siswa ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || classesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <StudentTable students={students} classes={classes} offset={offset} onEdit={openEditDialog} onDelete={openDeleteDialog} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={editingStudent} classes={classes} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteStudentDialog open={deleteOpen} onOpenChange={setDeleteOpen} student={deletingStudent} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
