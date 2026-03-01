'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Measurement, getBmiCategoryLabel, getBmiCategoryVariant } from '@/types/measurement';
import { Student } from '@/types/student';

interface MeasurementDataTableProps {
  measurements: Measurement[];
  classStudents: Student[];
  previousMap: Map<string, Measurement>;
  offset: number;
  onEdit: (measurement: Measurement) => void;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function DeltaBadge({ current, previous, unit }: { current: number | null; previous: number | null; unit: string }) {
  if (current === null || previous === null) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }

  const delta = Math.round((current - previous) * 10) / 10;

  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
        <Minus className="size-3" />0
      </span>
    );
  }

  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-green-600">
        <TrendingUp className="size-3" />+{delta} {unit}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 text-xs text-red-600">
      <TrendingDown className="size-3" />
      {delta} {unit}
    </span>
  );
}

export function MeasurementDataTable({ measurements, classStudents, previousMap, offset, onEdit }: MeasurementDataTableProps) {
  function getStudentName(studentId: string | null): string {
    if (!studentId) return '-';
    return classStudents.find((s) => s.student_id === studentId)?.full_name ?? 'Tidak diketahui';
  }

  function getStudentNisn(studentId: string | null): string {
    if (!studentId) return '-';
    return classStudents.find((s) => s.student_id === studentId)?.nisn ?? '-';
  }

  if (measurements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground text-sm">Tidak ada data pengukuran untuk filter yang dipilih.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-6 px-6">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">No</TableHead>
            <TableHead>Nama Siswa</TableHead>
            <TableHead className="hidden md:table-cell">NISN</TableHead>
            <TableHead className="hidden sm:table-cell">Tanggal</TableHead>
            <TableHead className="text-right">Tinggi (cm)</TableHead>
            <TableHead className="text-center hidden lg:table-cell">Δ TB</TableHead>
            <TableHead className="text-right">Berat (kg)</TableHead>
            <TableHead className="text-center hidden lg:table-cell">Δ BB</TableHead>
            <TableHead className="text-right">BMI</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="w-16 text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {measurements.map((m, index) => {
            const prev = previousMap.get(m.id) ?? null;
            return (
              <TableRow key={m.id}>
                <TableCell className="text-muted-foreground">{offset + index + 1}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{getStudentName(m.student_id)}</p>
                    <p className="text-xs text-muted-foreground sm:hidden">{formatDate(m.recorded_at)}</p>
                    <p className="text-xs text-muted-foreground md:hidden">{getStudentNisn(m.student_id)}</p>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm hidden md:table-cell">{getStudentNisn(m.student_id)}</TableCell>
                <TableCell className="text-muted-foreground text-sm hidden sm:table-cell">{formatDate(m.recorded_at)}</TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {m.height_cm?.toFixed(1) ?? '-'}
                  <div className="lg:hidden mt-0.5">
                    <DeltaBadge current={m.height_cm} previous={prev?.height_cm ?? null} unit="cm" />
                  </div>
                </TableCell>
                <TableCell className="text-center hidden lg:table-cell">
                  <DeltaBadge current={m.height_cm} previous={prev?.height_cm ?? null} unit="cm" />
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {m.weight_kg.toFixed(1)}
                  <div className="lg:hidden mt-0.5">
                    <DeltaBadge current={m.weight_kg} previous={prev?.weight_kg ?? null} unit="kg" />
                  </div>
                </TableCell>
                <TableCell className="text-center hidden lg:table-cell">
                  <DeltaBadge current={m.weight_kg} previous={prev?.weight_kg ?? null} unit="kg" />
                </TableCell>
                <TableCell className="text-right font-mono text-sm">{m.bmi_score?.toFixed(2) ?? '-'}</TableCell>
                <TableCell className="text-center">
                  {m.bmi_category ? (
                    <Badge variant={getBmiCategoryVariant(m.bmi_category)} className="text-xs whitespace-nowrap">
                      {getBmiCategoryLabel(m.bmi_category)}
                    </Badge>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-center">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(m)} title="Edit data">
                    <Pencil className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
