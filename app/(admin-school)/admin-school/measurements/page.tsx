'use client';

import { useState, useMemo } from 'react';
import { Search, TrendingUp, AlertTriangle, CheckCircle2, Users, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { AdminMeasurementTable } from '@/components/pages/admin-school/measurements';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialMeasurements } from '@/data/measurements';
import { initialSessions } from '@/data/measurement-sessions';
import { initialClasses } from '@/data/classes';
import { initialSchools } from '@/data/schools';
import { Measurement, getBmiCategoryLabel } from '@/types/measurement';

const LIMIT = 20;
const ALL_CLASSES = '__all__';
const ALL_MONTHS = '__all__';

export default function AdminMeasurementsPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const schoolName = initialSchools.find((s) => s.school_id === schoolId)?.name ?? '';

  // Classes in this school
  const schoolClasses = useMemo(() => initialClasses.filter((c) => c.school_id === schoolId && c.is_active), [schoolId]);

  // Academic years from classes
  const academicYears = useMemo(() => {
    const yearsSet = new Set(schoolClasses.map((c) => c.academic_year));
    return Array.from(yearsSet).sort().reverse();
  }, [schoolClasses]);

  const [selectedYear, setSelectedYear] = useState(academicYears[0] ?? '');

  // Classes filtered by selected academic year
  const filteredClasses = useMemo(() => schoolClasses.filter((c) => c.academic_year === selectedYear), [schoolClasses, selectedYear]);

  // Students in this school (active)
  const schoolStudents = useMemo(() => initialStudents.filter((s) => s.school_id === schoolId && s.is_active), [schoolId]);

  // All measurements for this school
  const [measurements] = useState<Measurement[]>(() => initialMeasurements.filter((m) => m.school_id === schoolId));

  // Sessions for this school
  const schoolSessions = useMemo(() => initialSessions.filter((s) => s.school_id === schoolId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [schoolId]);

  // Filter state
  const [selectedClass, setSelectedClass] = useState(ALL_CLASSES);
  const [selectedMonth, setSelectedMonth] = useState(ALL_MONTHS);
  const [searchQuery, setSearchQuery] = useState('');
  const [offset, setOffset] = useState(0);

  // Month options based on sessions (optionally filtered by class)
  const monthOptions = useMemo(() => {
    let sessions = schoolSessions;
    if (selectedClass !== ALL_CLASSES) {
      sessions = sessions.filter((s) => s.class_id === selectedClass);
    }
    const seen = new Set<string>();
    return sessions
      .map((s) => {
        const d = new Date(s.date);
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        return { value, label };
      })
      .filter((opt) => {
        if (seen.has(opt.value)) return false;
        seen.add(opt.value);
        return true;
      });
  }, [schoolSessions, selectedClass]);

  // Filter measurements
  const filteredMeasurements = useMemo(() => {
    let result = measurements;

    // Filter by class
    if (selectedClass !== ALL_CLASSES) {
      result = result.filter((m) => m.class_id === selectedClass);
    }

    // Filter by month
    if (selectedMonth && selectedMonth !== ALL_MONTHS) {
      const [year, month] = selectedMonth.split('-').map(Number);
      result = result.filter((m) => {
        const d = new Date(m.recorded_at);
        return d.getFullYear() === year && d.getMonth() + 1 === month;
      });
    }

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((m) => {
        const student = schoolStudents.find((s) => s.student_id === m.student_id);
        return student?.full_name.toLowerCase().includes(q);
      });
    }

    return result.sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime());
  }, [measurements, selectedClass, selectedMonth, searchQuery, schoolStudents]);

  const paginatedMeasurements = useMemo(() => filteredMeasurements.slice(offset, offset + LIMIT), [filteredMeasurements, offset]);

  // Previous measurement map for delta display (grouped by class)
  const previousMeasurementMap = useMemo(() => {
    const sortedSessions = schoolSessions.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Group sessions by class for accurate delta within same class
    const sessionsByClass = new Map<string, typeof sortedSessions>();
    for (const s of sortedSessions) {
      const list = sessionsByClass.get(s.class_id) ?? [];
      list.push(s);
      sessionsByClass.set(s.class_id, list);
    }

    const map = new Map<string, Measurement>();
    for (const m of measurements) {
      const classSessions = sessionsByClass.get(m.class_id ?? '') ?? [];
      const sessionIdx = classSessions.findIndex((s) => s.session_id === m.session_id);
      if (sessionIdx <= 0) continue;
      const prevSessionId = classSessions[sessionIdx - 1].session_id;
      const prev = measurements.find((pm) => pm.session_id === prevSessionId && pm.student_id === m.student_id);
      if (prev) map.set(m.id, prev);
    }
    return map;
  }, [measurements, schoolSessions]);

  // Stats based on filtered measurements
  const stats = useMemo(() => {
    const target = filteredMeasurements;
    const total = target.length;
    const normal = target.filter((m) => m.bmi_category === 'NORMAL').length;
    const underweight = target.filter((m) => m.bmi_category === 'UNDERWEIGHT' || m.bmi_category === 'SEVERELY_UNDERWEIGHT').length;
    const overweight = target.filter((m) => m.bmi_category === 'OVERWEIGHT' || m.bmi_category === 'OBESE').length;

    let improved = 0;
    const statusOrder: Record<string, number> = { SEVERELY_UNDERWEIGHT: 0, UNDERWEIGHT: 1, NORMAL: 2, OVERWEIGHT: 1, OBESE: 0 };
    for (const m of target) {
      const prev = previousMeasurementMap.get(m.id);
      if (prev && m.bmi_category && prev.bmi_category) {
        const currentScore = statusOrder[m.bmi_category] ?? 0;
        const prevScore = statusOrder[prev.bmi_category] ?? 0;
        if (currentScore > prevScore) improved++;
      }
    }

    return { total, normal, underweight, overweight, improved };
  }, [filteredMeasurements, previousMeasurementMap]);

  // Students in scope (based on class filter)
  const studentsInScope = useMemo(() => {
    if (selectedClass === ALL_CLASSES) return schoolStudents;
    return schoolStudents.filter((s) => s.class_id === selectedClass);
  }, [schoolStudents, selectedClass]);

  // At-risk measurements for alert
  const atRiskMeasurements = useMemo(() => {
    return filteredMeasurements.filter((m) => m.bmi_category && m.bmi_category !== 'NORMAL');
  }, [filteredMeasurements]);

  // Handlers
  function handleYearChange(value: string) {
    setSelectedYear(value);
    setSelectedClass(ALL_CLASSES);
    setSelectedMonth(ALL_MONTHS);
    setOffset(0);
  }

  function handleClassChange(value: string) {
    setSelectedClass(value);
    setSelectedMonth(ALL_MONTHS);
    setOffset(0);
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
    return schoolStudents.find((s) => s.student_id === studentId)?.full_name ?? 'Tidak diketahui';
  }

  function getClassName(classId: string | null): string {
    if (!classId) return '-';
    return filteredClasses.find((c) => c.class_id === classId)?.name ?? initialClasses.find((c) => c.class_id === classId)?.name ?? '-';
  }

  // Download CSV
  function handleDownload() {
    const headers = ['No', 'Nama Siswa', 'NISN', 'Kelas', 'Tanggal', 'Tinggi (cm)', 'Berat (kg)', 'BMI', 'Status BMI'];
    const rows = filteredMeasurements.map((m, i) => {
      const student = schoolStudents.find((s) => s.student_id === m.student_id);
      const clsName = getClassName(m.class_id);
      const date = new Date(m.recorded_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      return [i + 1, student?.full_name ?? '-', student?.nisn ?? '-', clsName, date, m.height_cm?.toFixed(1) ?? '-', m.weight_kg.toFixed(1), m.bmi_score?.toFixed(2) ?? '-', m.bmi_category ? getBmiCategoryLabel(m.bmi_category) : '-'];
    });

    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    // Build filename
    const parts = ['Data_Pengukuran'];
    if (selectedClass !== ALL_CLASSES) {
      const cls = getClassName(selectedClass).replace(/\s+/g, '_');
      parts.push(cls);
    }
    if (selectedMonth !== ALL_MONTHS) {
      parts.push(selectedMonth);
    }
    parts.push(selectedYear.replace('/', '-'));

    link.href = url;
    link.download = `${parts.join('_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Data Pengukuran</h1>
          <p className="text-muted-foreground mt-1 text-sm">Rekap pengukuran kesehatan siswa — {schoolName}</p>
        </div>
        <Button onClick={handleDownload} disabled={filteredMeasurements.length === 0} className="self-end sm:self-auto shrink-0">
          <Download className="size-4" />
          <span className="hidden sm:inline">Download CSV</span>
          <span className="sm:hidden">Download</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={selectedYear} onValueChange={handleYearChange}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Tahun Ajaran" />
          </SelectTrigger>
          <SelectContent>
            {academicYears.map((year) => (
              <SelectItem key={year} value={year}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedClass} onValueChange={handleClassChange}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Pilih Kelas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CLASSES}>Semua Kelas</SelectItem>
            {filteredClasses.map((cls) => (
              <SelectItem key={cls.class_id} value={cls.class_id}>
                {cls.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedMonth} onValueChange={handleMonthChange}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Pilih Bulan" />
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
            <p className="text-xs text-muted-foreground">dari {studentsInScope.length} siswa</p>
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
            {stats.underweight > 0 && <p className="text-xs text-muted-foreground">{filteredMeasurements.filter((m) => m.bmi_category === 'SEVERELY_UNDERWEIGHT').length > 0 && 'termasuk sangat kurus'}</p>}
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
            <p className="text-xs text-muted-foreground">vs bulan sebelumnya</p>
          </CardContent>
        </Card>
      </div>

      {/* At-risk alert */}
      {atRiskMeasurements.length > 0 && selectedMonth !== ALL_MONTHS && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-950/30">
          <div className="flex items-start gap-2">
            <AlertTriangle className="size-4 text-orange-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Siswa yang Perlu Perhatian</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {atRiskMeasurements.map((m) => (
                  <Badge key={m.id} variant="outline" className="text-xs border-orange-300 text-orange-700 dark:text-orange-400">
                    {getStudentName(m.student_id)} ({getClassName(m.class_id)}) — {m.bmi_category ? getBmiCategoryLabel(m.bmi_category) : '-'}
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
          <AdminMeasurementTable measurements={paginatedMeasurements} students={schoolStudents} classes={schoolClasses} previousMap={previousMeasurementMap} offset={offset} />
          <Pagination total={filteredMeasurements.length} limit={LIMIT} offset={offset} onPageChange={setOffset} />
        </CardContent>
      </Card>
    </div>
  );
}
