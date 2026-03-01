'use client';

import { useState, useMemo } from 'react';
import { Search, TrendingUp, AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { MeasurementDataTable, EditMeasurementDialog } from '@/components/pages/teacher/measurements-data';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialMeasurements } from '@/data/measurements';
import { initialSessions } from '@/data/measurement-sessions';
import { initialClasses } from '@/data/classes';
import { Measurement, calculateBmi, getBmiCategoryLabel } from '@/types/measurement';

const LIMIT = 20;
const ALL_MONTHS = '__all__';

export default function MeasurementsDataPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const classId = currentUser?.class_id ?? '';

  const className = initialClasses.find((c) => c.class_id === classId)?.name ?? '';
  const classStudents = initialStudents.filter((s) => s.school_id === schoolId && s.class_id === classId && s.is_active);

  const [measurements, setMeasurements] = useState<Measurement[]>(() => initialMeasurements.filter((m) => m.school_id === schoolId && m.class_id === classId));

  const classSessions = useMemo(() => initialSessions.filter((s) => s.school_id === schoolId && s.class_id === classId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [schoolId, classId]);

  // Month options from sessions (descending order)
  const monthOptions = useMemo(() => {
    return classSessions.map((s) => {
      const d = new Date(s.date);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      return { value, label };
    });
  }, [classSessions]);

  const [selectedMonth, setSelectedMonth] = useState(monthOptions[0]?.value ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [offset, setOffset] = useState(0);

  // Filter measurements
  const filteredMeasurements = useMemo(() => {
    let result = measurements;

    if (selectedMonth && selectedMonth !== ALL_MONTHS) {
      const [year, month] = selectedMonth.split('-').map(Number);
      result = result.filter((m) => {
        const d = new Date(m.recorded_at);
        return d.getFullYear() === year && d.getMonth() + 1 === month;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((m) => {
        const student = classStudents.find((s) => s.student_id === m.student_id);
        return student?.full_name.toLowerCase().includes(q);
      });
    }

    return result.sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime());
  }, [measurements, selectedMonth, searchQuery, classStudents]);

  const paginatedMeasurements = useMemo(() => filteredMeasurements.slice(offset, offset + LIMIT), [filteredMeasurements, offset]);

  // Pre-compute previous measurement map for delta display
  const previousMeasurementMap = useMemo(() => {
    const sortedSessions = classSessions.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const sessionOrder = new Map(sortedSessions.map((s, i) => [s.session_id, i]));

    const map = new Map<string, Measurement>();
    for (const m of measurements) {
      const idx = sessionOrder.get(m.session_id);
      if (idx === undefined || idx === 0) continue;
      const prevSessionId = sortedSessions[idx - 1].session_id;
      const prev = measurements.find((pm) => pm.session_id === prevSessionId && pm.student_id === m.student_id);
      if (prev) map.set(m.id, prev);
    }
    return map;
  }, [measurements, classSessions]);

  // Stats for selected month
  const stats = useMemo(() => {
    const monthMeasurements =
      selectedMonth === ALL_MONTHS
        ? measurements
        : measurements.filter((m) => {
            if (!selectedMonth) return true;
            const [year, month] = selectedMonth.split('-').map(Number);
            const d = new Date(m.recorded_at);
            return d.getFullYear() === year && d.getMonth() + 1 === month;
          });

    const total = monthMeasurements.length;
    const normal = monthMeasurements.filter((m) => m.bmi_category === 'NORMAL').length;
    const underweight = monthMeasurements.filter((m) => m.bmi_category === 'UNDERWEIGHT' || m.bmi_category === 'SEVERELY_UNDERWEIGHT').length;
    const overweight = monthMeasurements.filter((m) => m.bmi_category === 'OVERWEIGHT' || m.bmi_category === 'OBESE').length;

    // Count students who improved BMI category from previous month
    let improved = 0;
    const statusOrder = { SEVERELY_UNDERWEIGHT: 0, UNDERWEIGHT: 1, NORMAL: 2, OVERWEIGHT: 1, OBESE: 0 };
    for (const m of monthMeasurements) {
      const prev = previousMeasurementMap.get(m.id);
      if (prev && m.bmi_category && prev.bmi_category) {
        const currentScore = statusOrder[m.bmi_category] ?? 0;
        const prevScore = statusOrder[prev.bmi_category] ?? 0;
        if (currentScore > prevScore) improved++;
      }
    }

    return { total, normal, underweight, overweight, improved };
  }, [measurements, selectedMonth, previousMeasurementMap]);

  // Edit state
  const [editOpen, setEditOpen] = useState(false);
  const [editingMeasurement, setEditingMeasurement] = useState<Measurement | null>(null);

  function handleEdit(measurement: Measurement) {
    setEditingMeasurement(measurement);
    setEditOpen(true);
  }

  function handleSaveEdit(id: string, heightCm: number, weightKg: number) {
    const bmi = calculateBmi(heightCm, weightKg);
    setMeasurements((prev) => prev.map((m) => (m.id === id ? { ...m, height_cm: heightCm, weight_kg: weightKg, bmi_score: bmi.score, bmi_category: bmi.category } : m)));
    setEditOpen(false);
  }

  function handleMonthChange(value: string) {
    setSelectedMonth(value);
    setOffset(0);
  }

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    setOffset(0);
  }

  function getStudentName(studentId: string | null): string {
    if (!studentId) return '-';
    return classStudents.find((s) => s.student_id === studentId)?.full_name ?? 'Tidak diketahui';
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Data Pengukuran</h1>
        <p className="text-muted-foreground mt-1 text-sm">Rekap hasil pengukuran kesehatan siswa {className && `— ${className}`}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={selectedMonth} onValueChange={handleMonthChange}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="Pilih bulan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_MONTHS}>Semua Bulan</SelectItem>
            {monthOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Cari nama siswa..." value={searchQuery} onChange={(e) => handleSearchChange(e.target.value)} className="pl-9" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium flex items-center gap-1">
              <Users className="size-3" /> Total Diukur
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">dari {classStudents.length} siswa</p>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-green-600 flex items-center gap-1">
              <CheckCircle2 className="size-3" /> Normal
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-green-600">{stats.normal}</div>
            {stats.total > 0 && <p className="text-xs text-muted-foreground">{Math.round((stats.normal / stats.total) * 100)}%</p>}
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-orange-600 flex items-center gap-1">
              <AlertTriangle className="size-3" /> Kurus
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-orange-600">{stats.underweight}</div>
            {stats.underweight > 0 && (
              <p className="text-xs text-muted-foreground">
                {measurements.filter((m) => {
                  if (selectedMonth && selectedMonth !== ALL_MONTHS) {
                    const [year, month] = selectedMonth.split('-').map(Number);
                    const d = new Date(m.recorded_at);
                    if (d.getFullYear() !== year || d.getMonth() + 1 !== month) return false;
                  }
                  return m.bmi_category === 'SEVERELY_UNDERWEIGHT';
                }).length > 0 && 'termasuk sangat kurus'}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-destructive flex items-center gap-1">
              <AlertTriangle className="size-3" /> Gemuk / Obesitas
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-destructive">{stats.overweight}</div>
          </CardContent>
        </Card>
        <Card className="py-0 col-span-2 lg:col-span-1">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-blue-600 flex items-center gap-1">
              <TrendingUp className="size-3" /> Membaik
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-blue-600">{stats.improved}</div>
            <p className="text-xs text-muted-foreground">dari bulan lalu</p>
          </CardContent>
        </Card>
      </div>

      {/* Insight alert for at-risk students */}
      {stats.underweight + stats.overweight > 0 && selectedMonth !== ALL_MONTHS && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-950/30">
          <div className="flex items-start gap-2">
            <AlertTriangle className="size-4 text-orange-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Siswa yang Perlu Perhatian</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {filteredMeasurements
                  .filter((m) => m.bmi_category && m.bmi_category !== 'NORMAL')
                  .map((m) => (
                    <Badge key={m.id} variant="outline" className="text-xs border-orange-300 text-orange-700 dark:text-orange-400">
                      {getStudentName(m.student_id)} — {m.bmi_category ? getBmiCategoryLabel(m.bmi_category) : '-'}
                    </Badge>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Hasil Pengukuran ({filteredMeasurements.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <MeasurementDataTable measurements={paginatedMeasurements} classStudents={classStudents} previousMap={previousMeasurementMap} offset={offset} onEdit={handleEdit} />
          <Pagination total={filteredMeasurements.length} limit={LIMIT} offset={offset} onPageChange={setOffset} />
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <EditMeasurementDialog
        key={editingMeasurement?.id ?? 'none'}
        open={editOpen}
        onOpenChange={setEditOpen}
        measurement={editingMeasurement}
        studentName={editingMeasurement ? getStudentName(editingMeasurement.student_id) : ''}
        onSave={handleSaveEdit}
      />
    </div>
  );
}
