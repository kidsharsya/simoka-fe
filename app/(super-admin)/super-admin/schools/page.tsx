'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { SchoolTable, SchoolFormDialog, DeleteSchoolDialog } from '@/components/pages/super-admin/schools';
import { getSchools, createSchool, updateSchool, deleteSchool } from '@/lib/schools';
import { School, CreateSchoolPayload } from '@/types/school';

const LIMIT = 20;

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingSchool, setDeletingSchool] = useState<School | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchSchools(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getSchools(LIMIT, currentOffset);
      setSchools(res.items);
      setTotal(res.total);
    } catch {
      // API error handled by apiFetch (auto-redirect on 401)
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSchools(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  async function handleCreate(data: CreateSchoolPayload) {
    setFormLoading(true);
    try {
      await createSchool(data);
      setFormOpen(false);
      setOffset(0);
      await fetchSchools(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: CreateSchoolPayload) {
    if (!editingSchool) return;
    setFormLoading(true);
    try {
      await updateSchool(editingSchool.school_id, data);
      setFormOpen(false);
      await fetchSchools();
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(schoolId: string) {
    setDeleteLoading(true);
    try {
      await deleteSchool(schoolId);
      setDeleteOpen(false);
      await fetchSchools();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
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
          <CardTitle>Daftar Sekolah ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <SchoolTable schools={schools} onEdit={openEditDialog} onDelete={openDeleteDialog} offset={offset} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <SchoolFormDialog open={formOpen} onOpenChange={setFormOpen} school={editingSchool} onSubmit={editingSchool ? handleEdit : handleCreate} loading={formLoading} />

      <DeleteSchoolDialog open={deleteOpen} onOpenChange={setDeleteOpen} school={deletingSchool} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
