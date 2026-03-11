'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { Device, ProvisionDevicePayload, UpdateDevicePayload } from '@/types/device';
import { School } from '@/types/school';

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: Device | null;
  schools: School[];
  onCreateSubmit: (data: ProvisionDevicePayload) => void;
  onEditSubmit: (data: UpdateDevicePayload) => void;
  loading?: boolean;
}

interface FormErrors {
  label?: string;
  school_id?: string;
}

export function DeviceFormDialog({ open, onOpenChange, device, schools, onCreateSubmit, onEditSubmit, loading }: DeviceFormDialogProps) {
  const [label, setLabel] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const isEdit = device !== null;

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLabel(device?.label ?? '');
      setSchoolId(device?.school_id ?? '');
      setErrors({});
    }
  }, [open, device]);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!label.trim()) {
      newErrors.label = 'Label wajib diisi';
    }

    if (!schoolId) {
      newErrors.school_id = 'Sekolah wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    if (isEdit) {
      onEditSubmit({ label: label.trim(), school_id: schoolId });
    } else {
      onCreateSubmit({ label: label.trim(), school_id: schoolId });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Perangkat' : 'Tambah Perangkat'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Perbarui informasi perangkat di bawah ini.' : 'Isi informasi perangkat baru di bawah ini.'}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="device-label">Label</Label>
            <Input id="device-label" placeholder="Contoh: UKS-1" value={label} onChange={(e) => setLabel(e.target.value)} aria-invalid={!!errors.label} />
            {errors.label && <p className="text-destructive text-sm">{errors.label}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="device-school">Sekolah</Label>
            <Select value={schoolId} onValueChange={setSchoolId}>
              <SelectTrigger id="device-school" aria-invalid={!!errors.school_id} className="w-full">
                <SelectValue placeholder="Pilih sekolah" />
              </SelectTrigger>
              <SelectContent>
                {schools.map((school) => (
                  <SelectItem key={school.school_id} value={school.school_id}>
                    {school.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.school_id && <p className="text-destructive text-sm">{errors.school_id}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? 'Simpan Perubahan' : 'Tambah Perangkat'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
