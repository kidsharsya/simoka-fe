'use client';

import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { StudentTable, StudentFormDialog, DeleteStudentDialog } from '@/components/pages/admin-school/students';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialClasses } from '@/data/classes';
import { Student, CreateStudentPayload } from '@/types/student';

const LIMIT = 20;

export default function StudentsPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const schoolClasses = initialClasses.filter((c) => c.school_id === schoolId && c.is_active);

  const schoolStudentsInit = initialStudents.filter((s) => s.school_id === schoolId);
  const [students, setStudents] = useState<Student[]>(schoolStudentsInit);

  const [offset, setOffset] = useState(0);

  const paginatedStudents = useMemo(() => students.slice(offset, offset + LIMIT), [students, offset]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  function handleCreate(data: CreateStudentPayload) {
    const newStudent: Student = {
      student_id: `st${Date.now()}`,
      school_id: data.school_id,
      class_id: data.class_id,
      full_name: data.full_name,
      nisn: data.nisn,
      gender: data.gender,
      birth_date: data.birth_date,
      is_active: true,
    };
    setStudents((prev) => [...prev, newStudent]);
  }

  function handleEdit(data: CreateStudentPayload) {
    if (!editingStudent) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.student_id === editingStudent.student_id
          ? {
              ...s,
              full_name: data.full_name,
              nisn: data.nisn,
              gender: data.gender,
              birth_date: data.birth_date,
              class_id: data.class_id,
            }
          : s,
      ),
    );
  }

  function handleDelete(studentId: string) {
    setStudents((prev) => prev.filter((s) => s.student_id !== studentId));
    // Reset offset if current page becomes empty
    const newTotal = students.length - 1;
    if (offset >= newTotal && offset > 0) {
      setOffset(Math.max(0, offset - LIMIT));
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
          <CardTitle>Daftar Siswa ({students.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <StudentTable students={paginatedStudents} classes={schoolClasses} offset={offset} onEdit={openEditDialog} onDelete={openDeleteDialog} />
          <Pagination total={students.length} limit={LIMIT} offset={offset} onPageChange={setOffset} />
        </CardContent>
      </Card>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={editingStudent} schoolId={schoolId} classes={schoolClasses} onSubmit={editingStudent ? handleEdit : handleCreate} />

      <DeleteStudentDialog open={deleteOpen} onOpenChange={setDeleteOpen} student={deletingStudent} onConfirm={handleDelete} />
    </div>
  );
}
