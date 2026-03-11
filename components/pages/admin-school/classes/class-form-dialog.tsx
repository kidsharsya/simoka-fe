'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User } from '@/types/user';
import { Class, CreateClassPayload, UpdateClassPayload } from '@/types/class';

interface ClassFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classData: Class | null;
  teachers: User[];
  onCreateSubmit: (data: CreateClassPayload) => void;
  onEditSubmit: (data: UpdateClassPayload) => void;
  loading?: boolean;
}

interface FormErrors {
  name?: string;
  academic_year?: string;
}

const NO_TEACHER_VALUE = '__none__';

export function ClassFormDialog({ open, onOpenChange, classData, teachers, onCreateSubmit, onEditSubmit, loading }: ClassFormDialogProps) {
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [teacherId, setTeacherId] = useState<string>(NO_TEACHER_VALUE);
  const [errors, setErrors] = useState<FormErrors>({});

  const isEdit = classData !== null;

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(classData?.name ?? '');
      setAcademicYear(classData?.academic_year ?? '2025/2026');
      setTeacherId(classData?.homeroom_teacher_id ?? NO_TEACHER_VALUE);
      setErrors({});
    }
  }, [open, classData]);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Nama kelas wajib diisi';
    }

    if (!academicYear.trim()) {
      newErrors.academic_year = 'Tahun ajaran wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    if (isEdit) {
      onEditSubmit({
        homeroom_teacher_id: teacherId === NO_TEACHER_VALUE ? null : teacherId,
        name: name.trim(),
        academic_year: academicYear.trim(),
      });
    } else {
      onCreateSubmit({
        school_id: '',
        homeroom_teacher_id: teacherId === NO_TEACHER_VALUE ? null : teacherId,
        name: name.trim(),
        academic_year: academicYear.trim(),
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Kelas' : 'Tambah Kelas'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi kelas di bawah ini.' : 'Isi informasi kelas baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="class-name">Nama Kelas</Label>
            <Input id="class-name" placeholder="Contoh: Kelas 1A" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
            {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-academic-year">Tahun Ajaran</Label>
            <Input id="class-academic-year" placeholder="Contoh: 2025/2026" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} aria-invalid={!!errors.academic_year} />
            {errors.academic_year && <p className="text-destructive text-sm">{errors.academic_year}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-teacher">Wali Kelas</Label>
            <Select value={teacherId} onValueChange={setTeacherId}>
              <SelectTrigger id="class-teacher" className="w-full">
                <SelectValue placeholder="Pilih wali kelas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_TEACHER_VALUE}>Tidak ada</SelectItem>
                {teachers.map((teacher) => (
                  <SelectItem key={teacher.user_id} value={teacher.user_id}>
                    {teacher.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Kelas'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
