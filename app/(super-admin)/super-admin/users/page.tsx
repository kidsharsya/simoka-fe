'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserTable, UserFormDialog, DeleteUserDialog } from '@/components/pages/super-admin/users';
import { users as initialUsers, User } from '@/data/users';
import { initialSchools } from '@/data/schools';
import { CreateUserPayload } from '@/types/user';

export default function UsersPage() {
  const [userList, setUserList] = useState<User[]>(initialUsers);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  function handleCreate(data: CreateUserPayload) {
    const newUser: User = {
      id: `u${Date.now()}`,
      school_id: data.school_id,
      class_id: null,
      username: data.email.split('@')[0],
      email: data.email,
      full_name: data.full_name,
      password: data.password,
      role: data.role,
      is_active: true,
    };
    setUserList((prev) => [...prev, newUser]);
  }

  function handleEdit(data: CreateUserPayload) {
    if (!editingUser) return;
    setUserList((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              full_name: data.full_name,
              email: data.email,
              role: data.role,
              school_id: data.school_id,
              ...(data.password ? { password: data.password } : {}),
            }
          : u,
      ),
    );
  }

  function handleDelete(userId: string) {
    setUserList((prev) => prev.filter((u) => u.id !== userId));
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
          <CardTitle>Daftar Pengguna ({userList.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <UserTable users={userList} schools={initialSchools} onEdit={openEditDialog} onDelete={openDeleteDialog} />
        </CardContent>
      </Card>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editingUser} schools={initialSchools} onSubmit={editingUser ? handleEdit : handleCreate} />

      <DeleteUserDialog open={deleteOpen} onOpenChange={setDeleteOpen} user={deletingUser} onConfirm={handleDelete} />
    </div>
  );
}
