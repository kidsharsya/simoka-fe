'use client';

import { useEffect, useState } from 'react';
import { Plus, ScanFace, Upload, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { StudentTable, StudentFormDialog, DeleteStudentDialog, DeviceSelectionDialog, BulkImportDialog } from '@/components/pages/teacher/students';
import { getCurrentUser } from '@/lib/auth';
import { getClassStudents, createStudent, updateStudent, deleteStudent } from '@/lib/students';
import { initialDevices } from '@/data/devices';
import { Student, CreateStudentPayload, UpdateStudentPayload } from '@/types/student';

const LIMIT = 20;

export default function StudentsPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const classId = currentUser?.class_id ?? '';

  const schoolDevices = initialDevices.filter((d) => d.school_id === schoolId);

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

  const [deviceDialogOpen, setDeviceDialogOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);

  async function fetchStudents(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getClassStudents(classId, LIMIT, currentOffset);
      setStudents(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (classId) fetchStudents(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, classId]);

  async function handleCreate(data: CreateStudentPayload) {
    setFormLoading(true);
    try {
      await createStudent({ ...data, school_id: schoolId, class_id: classId });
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
          <h1 className="text-2xl md:text-3xl font-bold">Data Siswa</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar siswa di kelas Anda</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="sm:size-default" onClick={() => setDeviceDialogOpen(true)}>
            <ScanFace className="size-4" />
            <span className="hidden sm:inline">Registrasi Wajah</span>
            <span className="sm:hidden">FR</span>
          </Button>
          <Button variant="outline" size="sm" className="sm:size-default" onClick={() => setBulkImportOpen(true)}>
            <Upload className="size-4" />
            <span className="hidden sm:inline">Import XLSX</span>
            <span className="sm:hidden">Import</span>
          </Button>
          <Button size="sm" className="sm:size-default" onClick={openCreateDialog}>
            <Plus className="size-4" />
            Tambah Siswa
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Siswa ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <StudentTable students={students} offset={offset} onEdit={openEditDialog} onDelete={openDeleteDialog} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={editingStudent} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteStudentDialog open={deleteOpen} onOpenChange={setDeleteOpen} student={deletingStudent} onConfirm={handleDelete} loading={deleteLoading} />

      <DeviceSelectionDialog open={deviceDialogOpen} onOpenChange={setDeviceDialogOpen} devices={schoolDevices} />

      <BulkImportDialog
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        classId={classId}
        onSuccess={() => {
          setOffset(0);
          fetchStudents(0);
        }}
      />
    </div>
  );
}
