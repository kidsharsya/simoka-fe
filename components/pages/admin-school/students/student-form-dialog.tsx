'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { Class } from '@/types/class';
import { Student, Gender, CreateStudentPayload, UpdateStudentPayload } from '@/types/student';

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  classes: Class[];
  onCreateSubmit: (data: CreateStudentPayload) => void;
  onEditSubmit: (data: UpdateStudentPayload) => void;
  loading?: boolean;
}

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' },
];

interface FormErrors {
  full_name?: string;
  nisn?: string;
  gender?: string;
  birth_date?: string;
  class_id?: string;
}

export function StudentFormDialog({ open, onOpenChange, student, classes, onCreateSubmit, onEditSubmit, loading }: StudentFormDialogProps) {
  const [fullName, setFullName] = useState('');
  const [nisn, setNisn] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [birthDate, setBirthDate] = useState('');
  const [classId, setClassId] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const isEdit = student !== null;

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFullName(student?.full_name ?? '');
      setNisn(student?.nisn ?? '');
      setGender(student?.gender ?? '');
      setBirthDate(student?.birth_date ?? '');
      setClassId(student?.class_id ?? '');
      setErrors({});
    }
  }, [open, student]);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!fullName.trim()) {
      newErrors.full_name = 'Nama lengkap wajib diisi';
    }

    if (!nisn.trim()) {
      newErrors.nisn = 'NISN wajib diisi';
    } else if (nisn.trim().length > 20) {
      newErrors.nisn = 'NISN maksimal 20 karakter';
    }

    if (!gender) {
      newErrors.gender = 'Jenis kelamin wajib dipilih';
    }

    if (!birthDate) {
      newErrors.birth_date = 'Tanggal lahir wajib diisi';
    }

    if (!classId) {
      newErrors.class_id = 'Kelas wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    const payload = {
      class_id: classId,
      full_name: fullName.trim(),
      nisn: nisn.trim(),
      gender: gender as Gender,
      birth_date: birthDate,
    };

    if (isEdit) {
      onEditSubmit(payload);
    } else {
      onCreateSubmit(payload as CreateStudentPayload);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Siswa' : 'Tambah Siswa'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi siswa di bawah ini.' : 'Isi informasi siswa baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="student-full-name">Nama Lengkap</Label>
            <Input id="student-full-name" placeholder="Masukkan nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={!!errors.full_name} />
            {errors.full_name && <p className="text-destructive text-sm">{errors.full_name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="student-nisn">NISN</Label>
            <Input id="student-nisn" placeholder="Masukkan NISN" value={nisn} onChange={(e) => setNisn(e.target.value)} maxLength={20} aria-invalid={!!errors.nisn} />
            {errors.nisn && <p className="text-destructive text-sm">{errors.nisn}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="student-gender">Jenis Kelamin</Label>
              <Select value={gender} onValueChange={(val) => setGender(val as Gender)}>
                <SelectTrigger id="student-gender" aria-invalid={!!errors.gender} className="w-full">
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.gender && <p className="text-destructive text-sm">{errors.gender}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="student-birth-date">Tanggal Lahir</Label>
              <Input id="student-birth-date" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} aria-invalid={!!errors.birth_date} />
              {errors.birth_date && <p className="text-destructive text-sm">{errors.birth_date}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="student-class">Kelas</Label>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger id="student-class" aria-invalid={!!errors.class_id} className="w-full">
                <SelectValue placeholder="Pilih kelas" />
              </SelectTrigger>
              <SelectContent>
                {classes
                  .filter((c) => c.is_active)
                  .map((cls) => (
                    <SelectItem key={cls.class_id} value={cls.class_id}>
                      {cls.name} ({cls.academic_year})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {errors.class_id && <p className="text-destructive text-sm">{errors.class_id}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? 'Simpan Perubahan' : 'Tambah Siswa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
