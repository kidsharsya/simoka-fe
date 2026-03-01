'use client';

import { useState, useMemo } from 'react';
import { Plus, ScanFace, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { StudentTable, StudentFormDialog, DeleteStudentDialog, DeviceSelectionDialog, BulkImportDialog } from '@/components/pages/teacher/students';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialClasses } from '@/data/classes';
import { initialFaceTemplates } from '@/data/face-templates';
import { initialDevices } from '@/data/devices';
import { Student, CreateStudentPayload } from '@/types/student';
import { FaceTemplate } from '@/types/face-template';

const LIMIT = 20;

export default function StudentsPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const classId = currentUser?.class_id ?? '';

  const className = initialClasses.find((c) => c.class_id === classId)?.name ?? '';

  const schoolDevices = initialDevices.filter((d) => d.school_id === schoolId);

  const classStudentsInit = initialStudents.filter((s) => s.school_id === schoolId && s.class_id === classId);
  const [students, setStudents] = useState<Student[]>(classStudentsInit);

  const schoolFaceTemplatesInit = initialFaceTemplates.filter((ft) => ft.school_id === schoolId);
  const [faceTemplates, setFaceTemplates] = useState<FaceTemplate[]>(schoolFaceTemplatesInit);

  const [offset, setOffset] = useState(0);

  const paginatedStudents = useMemo(() => students.slice(offset, offset + LIMIT), [students, offset]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const [deviceDialogOpen, setDeviceDialogOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);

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
            }
          : s,
      ),
    );
  }

  function handleDelete(studentId: string) {
    setStudents((prev) => prev.filter((s) => s.student_id !== studentId));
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
          <h1 className="text-2xl md:text-3xl font-bold">Data Siswa</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar siswa di kelas Anda {className && `— ${className}`}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="sm:size-default" onClick={() => setDeviceDialogOpen(true)}>
            <ScanFace className="size-4" />
            <span className="hidden sm:inline">Registrasi Wajah</span>
            <span className="sm:hidden">FR</span>
          </Button>
          <Button variant="outline" size="sm" className="sm:size-default" onClick={() => setBulkImportOpen(true)}>
            <Upload className="size-4" />
            <span className="hidden sm:inline">Import CSV</span>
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
          <CardTitle>Daftar Siswa ({students.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <StudentTable students={paginatedStudents} faceTemplates={faceTemplates} offset={offset} onEdit={openEditDialog} onDelete={openDeleteDialog} />
          <Pagination total={students.length} limit={LIMIT} offset={offset} onPageChange={setOffset} />
        </CardContent>
      </Card>

      <StudentFormDialog open={formOpen} onOpenChange={setFormOpen} student={editingStudent} schoolId={schoolId} classId={classId} onSubmit={editingStudent ? handleEdit : handleCreate} />

      <DeleteStudentDialog open={deleteOpen} onOpenChange={setDeleteOpen} student={deletingStudent} onConfirm={handleDelete} />

      <DeviceSelectionDialog open={deviceDialogOpen} onOpenChange={setDeviceDialogOpen} devices={schoolDevices} />

      <BulkImportDialog
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        schoolId={schoolId}
        classId={classId}
        existingNisns={students.map((s) => s.nisn)}
        onImport={(importedStudents) => {
          const newStudents = importedStudents.map((data, i) => ({
            student_id: `st${Date.now()}_${i}`,
            school_id: data.school_id,
            class_id: data.class_id,
            full_name: data.full_name,
            nisn: data.nisn,
            gender: data.gender,
            birth_date: data.birth_date,
            is_active: true,
          }));
          setStudents((prev) => [...prev, ...newStudents]);
        }}
      />
    </div>
  );
}
