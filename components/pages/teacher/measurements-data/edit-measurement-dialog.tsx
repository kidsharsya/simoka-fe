'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Measurement, calculateBmi, getBmiCategoryLabel, getBmiCategoryVariant } from '@/types/measurement';

interface EditMeasurementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  measurement: Measurement | null;
  studentName: string;
  onSave: (id: string, heightCm: number, weightKg: number) => void;
}

export function EditMeasurementDialog({ open, onOpenChange, measurement, studentName, onSave }: EditMeasurementDialogProps) {
  const [heightCm, setHeightCm] = useState(measurement?.height_cm?.toString() ?? '');
  const [weightKg, setWeightKg] = useState(measurement?.weight_kg.toString() ?? '');
  const [errors, setErrors] = useState<{ height?: string; weight?: string }>({});

  const parsedHeight = parseFloat(heightCm);
  const parsedWeight = parseFloat(weightKg);
  const canPreview = !isNaN(parsedHeight) && !isNaN(parsedWeight) && parsedHeight > 0 && parsedWeight > 0;
  const preview = canPreview ? calculateBmi(parsedHeight, parsedWeight) : null;

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
  }

  function validate(): boolean {
    const newErrors: { height?: string; weight?: string } = {};

    if (!heightCm || isNaN(parsedHeight) || parsedHeight <= 0) {
      newErrors.height = 'Tinggi badan harus berupa angka positif';
    } else if (parsedHeight < 50 || parsedHeight > 200) {
      newErrors.height = 'Tinggi badan harus antara 50-200 cm';
    }

    if (!weightKg || isNaN(parsedWeight) || parsedWeight <= 0) {
      newErrors.weight = 'Berat badan harus berupa angka positif';
    } else if (parsedWeight < 5 || parsedWeight > 100) {
      newErrors.weight = 'Berat badan harus antara 5-100 kg';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSave() {
    if (!measurement) return;
    if (!validate()) return;
    onSave(measurement.id, parsedHeight, parsedWeight);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Data Pengukuran</DialogTitle>
          <DialogDescription>Koreksi data tinggi dan berat badan siswa. BMI akan dihitung ulang secara otomatis.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/50 p-3">
            <p className="text-sm font-medium">{studentName}</p>
            {measurement && (
              <p className="text-xs text-muted-foreground mt-1">
                Tanggal:{' '}
                {new Date(measurement.recorded_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-height">Tinggi Badan (cm)</Label>
              <Input id="edit-height" type="number" step="0.1" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} aria-invalid={!!errors.height} />
              {errors.height && <p className="text-destructive text-xs">{errors.height}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-weight">Berat Badan (kg)</Label>
              <Input id="edit-weight" type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} aria-invalid={!!errors.weight} />
              {errors.weight && <p className="text-destructive text-xs">{errors.weight}</p>}
            </div>
          </div>

          {preview && (
            <div className="rounded-lg border p-3 space-y-2">
              <p className="text-xs text-muted-foreground font-medium">Hasil Perhitungan BMI</p>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  BMI: <span className="font-bold font-mono">{preview.score.toFixed(2)}</span>
                </span>
                <Badge variant={getBmiCategoryVariant(preview.category)}>{getBmiCategoryLabel(preview.category)}</Badge>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSave}>Simpan Perubahan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
