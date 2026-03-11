'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, CreateUserPayload, UpdateUserPayload } from '@/types/user';

interface TeacherFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher: User | null;
  onCreateSubmit: (data: CreateUserPayload) => void;
  onEditSubmit: (data: UpdateUserPayload) => void;
  loading?: boolean;
}

interface FormErrors {
  full_name?: string;
  email?: string;
  password?: string;
  confirm_password?: string;
}

export function TeacherFormDialog({ open, onOpenChange, teacher, onCreateSubmit, onEditSubmit, loading }: TeacherFormDialogProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const isEdit = teacher !== null;

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFullName(teacher?.full_name ?? '');
      setEmail(teacher?.email ?? '');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setErrors({});
    }
  }, [open, teacher]);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!fullName.trim()) {
      newErrors.full_name = 'Nama lengkap wajib diisi';
    }

    if (!email.trim()) {
      newErrors.email = 'Email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Format email tidak valid';
    }

    if (!isEdit) {
      if (!password) {
        newErrors.password = 'Password wajib diisi';
      } else if (password.length < 6) {
        newErrors.password = 'Password minimal 6 karakter';
      }

      if (!confirmPassword) {
        newErrors.confirm_password = 'Konfirmasi password wajib diisi';
      } else if (password !== confirmPassword) {
        newErrors.confirm_password = 'Password tidak cocok';
      }
    } else if (password) {
      if (password.length < 6) {
        newErrors.password = 'Password minimal 6 karakter';
      }
      if (password !== confirmPassword) {
        newErrors.confirm_password = 'Password tidak cocok';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    if (isEdit) {
      const payload: UpdateUserPayload = {
        full_name: fullName.trim(),
        email: email.trim(),
      };
      if (password) payload.password = password;
      onEditSubmit(payload);
    } else {
      onCreateSubmit({
        full_name: fullName.trim(),
        email: email.trim(),
        password: password,
        role: 'TEACHER',
        school_id: null,
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Guru' : 'Tambah Guru'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi guru di bawah ini.' : 'Isi informasi guru baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="teacher-full-name">Nama Lengkap</Label>
            <Input id="teacher-full-name" placeholder="Masukkan nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={!!errors.full_name} />
            {errors.full_name && <p className="text-destructive text-sm">{errors.full_name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacher-email">Email</Label>
            <Input id="teacher-email" type="email" placeholder="Masukkan email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
            {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacher-password">Password{isEdit && <span className="text-muted-foreground font-normal"> (kosongkan jika tidak ingin mengubah)</span>}</Label>
            <div className="relative">
              <Input
                id="teacher-password"
                type={showPassword ? 'text' : 'password'}
                placeholder={isEdit ? 'Masukkan password baru' : 'Masukkan password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                className="pr-10"
              />
              <Button type="button" variant="ghost" size="icon-xs" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword((prev) => !prev)} tabIndex={-1}>
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            {errors.password && <p className="text-destructive text-sm">{errors.password}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacher-confirm-password">Konfirmasi Password</Label>
            <div className="relative">
              <Input
                id="teacher-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Masukkan ulang password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-invalid={!!errors.confirm_password}
                className="pr-10"
              />
              <Button type="button" variant="ghost" size="icon-xs" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirmPassword((prev) => !prev)} tabIndex={-1}>
                {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            {errors.confirm_password && <p className="text-destructive text-sm">{errors.confirm_password}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Guru'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
