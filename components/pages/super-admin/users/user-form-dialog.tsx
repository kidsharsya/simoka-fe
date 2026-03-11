'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, UserRole, CreateUserPayload, UpdateUserPayload } from '@/types/user';
import { School } from '@/types/school';

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  schools: School[];
  onCreateSubmit: (data: CreateUserPayload) => void;
  onEditSubmit: (data: UpdateUserPayload) => void;
  loading?: boolean;
}

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'SCHOOL_ADMIN', label: 'Admin Sekolah' },
  { value: 'TEACHER', label: 'Guru' },
];

function getRoleLabel(role: UserRole): string {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

export { getRoleLabel };

interface FormErrors {
  full_name?: string;
  email?: string;
  password?: string;
  confirm_password?: string;
  role?: string;
  school_id?: string;
}

export function UserFormDialog({ open, onOpenChange, user, schools, onCreateSubmit, onEditSubmit, loading }: UserFormDialogProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<UserRole | ''>('');
  const [schoolId, setSchoolId] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});

  const isEdit = user !== null;
  const needsSchool = role === 'SCHOOL_ADMIN' || role === 'TEACHER';

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFullName(user?.full_name ?? '');
      setEmail(user?.email ?? '');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setRole(user?.role ?? '');
      setSchoolId(user?.school_id ?? '');
      setErrors({});
    }
  }, [open, user]);

  function handleRoleChange(value: string) {
    const newRole = value as UserRole;
    setRole(newRole);

    // Clear school if switching to SUPER_ADMIN
    if (newRole === 'SUPER_ADMIN') {
      setSchoolId('');
    }

    // Clear school error when role changes
    if (errors.school_id) {
      setErrors((prev) => ({ ...prev, school_id: undefined }));
    }
  }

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

    if (!role) {
      newErrors.role = 'Role wajib dipilih';
    }

    if (needsSchool && !schoolId) {
      newErrors.school_id = 'Sekolah wajib dipilih';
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
        role: role as UserRole,
        school_id: needsSchool ? schoolId : null,
      };
      if (password) payload.password = password;
      onEditSubmit(payload);
    } else {
      onCreateSubmit({
        full_name: fullName.trim(),
        email: email.trim(),
        password: password,
        role: role as UserRole,
        school_id: needsSchool ? schoolId : null,
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Pengguna' : 'Tambah Pengguna'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi pengguna di bawah ini.' : 'Isi informasi pengguna baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-full-name">Nama Lengkap</Label>
            <Input id="user-full-name" placeholder="Masukkan nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={!!errors.full_name} />
            {errors.full_name && <p className="text-destructive text-sm">{errors.full_name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-email">Email</Label>
            <Input id="user-email" type="email" placeholder="Masukkan email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
            {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-password">Password{isEdit && <span className="text-muted-foreground font-normal"> (kosongkan jika tidak ingin mengubah)</span>}</Label>
            <div className="relative">
              <Input
                id="user-password"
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
            <Label htmlFor="user-confirm-password">Konfirmasi Password</Label>
            <div className="relative">
              <Input
                id="user-confirm-password"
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

          <div className="space-y-2">
            <Label htmlFor="user-role">Role</Label>
            <Select value={role} onValueChange={handleRoleChange}>
              <SelectTrigger id="user-role" aria-invalid={!!errors.role} className="w-full">
                <SelectValue placeholder="Pilih role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.role && <p className="text-destructive text-sm">{errors.role}</p>}
          </div>

          {needsSchool && (
            <div className="space-y-2">
              <Label htmlFor="user-school">Sekolah</Label>
              <Select value={schoolId} onValueChange={setSchoolId}>
                <SelectTrigger id="user-school" aria-invalid={!!errors.school_id} className="w-full">
                  <SelectValue placeholder="Pilih sekolah" />
                </SelectTrigger>
                <SelectContent>
                  {schools
                    .filter((s) => s.is_active)
                    .map((school) => (
                      <SelectItem key={school.school_id} value={school.school_id}>
                        {school.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.school_id && <p className="text-destructive text-sm">{errors.school_id}</p>}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
