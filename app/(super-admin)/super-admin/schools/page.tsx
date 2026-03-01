'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SchoolTable, SchoolFormDialog, DeleteSchoolDialog } from '@/components/pages/super-admin/schools';
import { initialSchools } from '@/data/schools';
import { School, CreateSchoolPayload } from '@/types/school';

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>(initialSchools);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingSchool, setDeletingSchool] = useState<School | null>(null);

  function handleCreate(data: CreateSchoolPayload) {
    const newSchool: School = {
      school_id: `s${Date.now()}`,
      name: data.name,
      address: data.address,
      is_active: true,
    };
    setSchools((prev) => [...prev, newSchool]);
  }

  function handleEdit(data: CreateSchoolPayload) {
    if (!editingSchool) return;
    setSchools((prev) => prev.map((s) => (s.school_id === editingSchool.school_id ? { ...s, name: data.name, address: data.address } : s)));
  }

  function handleDelete(schoolId: string) {
    setSchools((prev) => prev.filter((s) => s.school_id !== schoolId));
  }

  function openCreateDialog() {
    setEditingSchool(null);
    setFormOpen(true);
  }

  function openEditDialog(school: School) {
    setEditingSchool(school);
    setFormOpen(true);
  }

  function openDeleteDialog(school: School) {
    setDeletingSchool(school);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Sekolah</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar sekolah yang terdaftar dalam sistem SIMOKA</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Sekolah
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Sekolah ({schools.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <SchoolTable schools={schools} onEdit={openEditDialog} onDelete={openDeleteDialog} />
        </CardContent>
      </Card>

      <SchoolFormDialog open={formOpen} onOpenChange={setFormOpen} school={editingSchool} onSubmit={editingSchool ? handleEdit : handleCreate} />

      <DeleteSchoolDialog open={deleteOpen} onOpenChange={setDeleteOpen} school={deletingSchool} onConfirm={handleDelete} />
    </div>
  );
}
