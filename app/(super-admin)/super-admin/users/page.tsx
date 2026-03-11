'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { UserTable, UserFormDialog, DeleteUserDialog } from '@/components/pages/super-admin/users';
import { getUsers, createUser, updateUser, deleteUser } from '@/lib/users';
import { useSchoolOptions } from '@/hooks/use-school-options';
import { User, CreateUserPayload, UpdateUserPayload } from '@/types/user';

const LIMIT = 20;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const { schools, loading: schoolsLoading } = useSchoolOptions();

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function fetchUsers(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getUsers(LIMIT, currentOffset);
      setUsers(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  async function handleCreate(data: CreateUserPayload) {
    setFormLoading(true);
    try {
      await createUser(data);
      setFormOpen(false);
      setOffset(0);
      await fetchUsers(0);
    } catch {
      // silently handled
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(data: UpdateUserPayload) {
    if (!editingUser) return;
    setFormLoading(true);
    try {
      await updateUser(editingUser.user_id, data);
      setFormOpen(false);
      await fetchUsers();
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
      await fetchUsers();
    } catch {
      // silently handled
    } finally {
      setDeleteLoading(false);
    }
  }

  function openCreateDialog() {
    setEditingUser(null);
    setFormOpen(true);
  }

  function openEditDialog(user: User) {
    setEditingUser(user);
    setFormOpen(true);
  }

  function openDeleteDialog(user: User) {
    setDeletingUser(user);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Kelola Pengguna</h1>
          <p className="text-muted-foreground mt-1 text-sm">Daftar pengguna yang terdaftar dalam sistem SIMOKA</p>
        </div>
        <Button onClick={openCreateDialog} className="self-end sm:self-auto shrink-0">
          <Plus className="size-4" />
          Tambah Pengguna
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Pengguna ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || schoolsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <UserTable users={users} schools={schools} onEdit={openEditDialog} onDelete={openDeleteDialog} offset={offset} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editingUser} schools={schools} onCreateSubmit={handleCreate} onEditSubmit={handleEdit} loading={formLoading} />

      <DeleteUserDialog open={deleteOpen} onOpenChange={setDeleteOpen} user={deletingUser} onConfirm={handleDelete} loading={deleteLoading} />
    </div>
  );
}
