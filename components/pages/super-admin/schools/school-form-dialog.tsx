'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { School, CreateSchoolPayload } from '@/types/school';

interface SchoolFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  school: School | null;
  onSubmit: (data: CreateSchoolPayload) => void;
  loading?: boolean;
}

export function SchoolFormDialog({ open, onOpenChange, school, onSubmit, loading }: SchoolFormDialogProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});

  const isEdit = school !== null;

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(school?.name ?? '');
      setAddress(school?.address ?? '');
      setErrors({});
    }
  }, [open, school]);

  function validate(): boolean {
    const newErrors: { name?: string; address?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Nama sekolah wajib diisi';
    }
    if (!address.trim()) {
      newErrors.address = 'Alamat wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      address: address.trim(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Sekolah' : 'Tambah Sekolah'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi sekolah di bawah ini.' : 'Isi informasi sekolah baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="school-name">Nama Sekolah</Label>
            <Input id="school-name" placeholder="Masukkan nama sekolah" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
            {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="school-address">Alamat</Label>
            <Textarea id="school-address" placeholder="Masukkan alamat sekolah" value={address} onChange={(e) => setAddress(e.target.value)} rows={3} aria-invalid={!!errors.address} />
            {errors.address && <p className="text-destructive text-sm">{errors.address}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Sekolah'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
