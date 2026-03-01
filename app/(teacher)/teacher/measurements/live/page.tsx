'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Activity, UserCheck, UserX, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialDevices } from '@/data/devices';
import { initialClasses } from '@/data/classes';
import { Measurement, IdentifyDecision, calculateBmi, getBmiCategoryLabel, getBmiCategoryVariant, getIdentifyDecisionLabel } from '@/types/measurement';

// Simulated student names for random measurement generation
const RANDOM_HEIGHTS = [110, 112, 114, 115, 116, 118, 119, 120, 121, 122, 123, 125];
const RANDOM_WEIGHTS = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30];

export default function LiveMeasurementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const deviceId = searchParams.get('device') ?? '';
  const sessionName = searchParams.get('name') ?? 'Sesi Pengukuran';
  const sessionDate = searchParams.get('date') ?? new Date().toISOString().split('T')[0];

  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const classId = currentUser?.class_id ?? '';

  const device = initialDevices.find((d) => d.device_id === deviceId);
  const classData = initialClasses.find((c) => c.class_id === classId);
  const classStudents = initialStudents.filter((s) => s.school_id === schoolId && s.class_id === classId && s.is_active);

  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Assign dialog state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigningMeasurement, setAssigningMeasurement] = useState<Measurement | null>(null);
  const [assignStudentId, setAssignStudentId] = useState('');

  // End session dialog
  const [endSessionOpen, setEndSessionOpen] = useState(false);

  const measuredStudentIds = measurements.filter((m) => m.student_id !== null).map((m) => m.student_id);
  const matchCount = measurements.filter((m) => m.identify_decision === 'MATCH').length;
  const unknownCount = measurements.filter((m) => m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS').length;
  const assignedUnknowns = measurements.filter((m) => (m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS') && m.student_id !== null).length;

  function getStudentName(studentId: string | null): string {
    if (!studentId) return '-';
    return classStudents.find((s) => s.student_id === studentId)?.full_name ?? 'Tidak diketahui';
  }

  function getDecisionBadge(decision: IdentifyDecision) {
    switch (decision) {
      case 'MATCH':
        return (
          <Badge variant="default" className="bg-green-600 hover:bg-green-700">
            <UserCheck className="size-3 mr-1" />
            {getIdentifyDecisionLabel(decision)}
          </Badge>
        );
      case 'UNKNOWN':
        return (
          <Badge variant="destructive">
            <UserX className="size-3 mr-1" />
            {getIdentifyDecisionLabel(decision)}
          </Badge>
        );
      case 'AMBIGUOUS':
        return (
          <Badge variant="secondary" className="text-orange-600 border-orange-300">
            <AlertTriangle className="size-3 mr-1" />
            {getIdentifyDecisionLabel(decision)}
          </Badge>
        );
    }
  }

  function simulateMeasurement() {
    if (isSimulating) return;
    setIsSimulating(true);

    // Simulate IoT processing time (fixed delay, randomness inside callback)
    setTimeout(() => {
      // Pick a random student or create unknown
      const unmeasuredStudents = classStudents.filter((s) => !measuredStudentIds.includes(s.student_id));
      const rand = Math.random();

      let decision: IdentifyDecision;
      let studentId: string | null = null;
      let identifyScore: number | null = null;
      let identifyMargin: number | null = null;

      if (rand < 0.7 && unmeasuredStudents.length > 0) {
        // 70% chance: recognized student
        decision = 'MATCH';
        const student = unmeasuredStudents[Math.floor(Math.random() * unmeasuredStudents.length)];
        studentId = student.student_id;
        identifyScore = 0.85 + Math.random() * 0.14;
        identifyMargin = 0.15 + Math.random() * 0.3;
      } else if (rand < 0.85) {
        // 15% chance: unknown
        decision = 'UNKNOWN';
        identifyScore = 0.1 + Math.random() * 0.3;
        identifyMargin = 0.01 + Math.random() * 0.05;
      } else {
        // 15% chance: ambiguous
        decision = 'AMBIGUOUS';
        identifyScore = 0.5 + Math.random() * 0.2;
        identifyMargin = 0.02 + Math.random() * 0.08;
      }

      const heightCm = RANDOM_HEIGHTS[Math.floor(Math.random() * RANDOM_HEIGHTS.length)] + Math.random() * 3;
      const weightKg = RANDOM_WEIGHTS[Math.floor(Math.random() * RANDOM_WEIGHTS.length)] + Math.random() * 2;
      const roundedHeight = Math.round(heightCm * 10) / 10;
      const roundedWeight = Math.round(weightKg * 10) / 10;
      const bmi = calculateBmi(roundedHeight, roundedWeight);

      const newMeasurement: Measurement = {
        id: `m_live_${Date.now()}`,
        session_id: `ms_live_${Date.now()}`,
        school_id: schoolId,
        device_id: deviceId,
        class_id: classId,
        student_id: studentId,
        identify_decision: decision,
        identify_score: Math.round(identifyScore! * 100000) / 100000,
        identify_margin: Math.round(identifyMargin! * 100000) / 100000,
        height_cm: roundedHeight,
        weight_kg: roundedWeight,
        bmi_score: bmi.score,
        bmi_category: bmi.category,
        recorded_at: new Date().toISOString(),
      };

      setMeasurements((prev) => [newMeasurement, ...prev]);
      setIsSimulating(false);
    }, 2500);
  }

  function openAssignDialog(measurement: Measurement) {
    setAssigningMeasurement(measurement);
    setAssignStudentId('');
    setAssignOpen(true);
  }

  function handleAssign() {
    if (!assigningMeasurement || !assignStudentId) return;
    setMeasurements((prev) => prev.map((m) => (m.id === assigningMeasurement.id ? { ...m, student_id: assignStudentId } : m)));
    setAssignOpen(false);
    setAssigningMeasurement(null);
  }

  function handleEndSession() {
    setEndSessionOpen(false);
    router.push('/teacher/measurements');
  }

  // Students not yet assigned to any measurement
  const unassignedStudents = classStudents.filter((s) => !measuredStudentIds.includes(s.student_id));

  if (!device) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/teacher/measurements')}>
            <ArrowLeft className="size-5" />
          </Button>
          <h1 className="text-xl md:text-3xl font-bold">Perangkat Tidak Ditemukan</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Perangkat IoT yang dipilih tidak ditemukan. Silakan kembali dan pilih perangkat lain.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <Button variant="ghost" size="icon" className="shrink-0" onClick={() => router.push('/teacher/measurements')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl md:text-3xl font-bold truncate">{sessionName}</h1>
            <p className="text-muted-foreground mt-1 text-xs md:text-sm">
              {classData?.name} — {new Date(sessionDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} — Perangkat: <span className="font-medium text-foreground">{device.name}</span>
            </p>
          </div>
        </div>
        <Button variant="destructive" size="sm" className="sm:size-default self-end sm:self-auto shrink-0" onClick={() => setEndSessionOpen(true)}>
          Akhiri Sesi
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium">Total Pengukuran</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold">{measurements.length}</div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-green-600">Dikenali</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-green-600">{matchCount}</div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-destructive">Tidak Dikenal / Ambigu</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-destructive">{unknownCount}</div>
            {assignedUnknowns > 0 && <p className="text-xs text-muted-foreground">{assignedUnknowns} sudah di-assign</p>}
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-orange-600">Belum Diukur</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <div className="text-lg font-bold text-orange-600">{unassignedStudents.length}</div>
            <p className="text-xs text-muted-foreground">dari {classStudents.length} siswa</p>
          </CardContent>
        </Card>
      </div>

      {/* Simulate button */}
      <Card>
        <CardContent className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Activity className={`size-5 shrink-0 ${isSimulating ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
            <div>
              <p className="text-sm font-medium">{isSimulating ? 'Mengukur siswa...' : 'Menunggu siswa berikutnya'}</p>
              <p className="text-muted-foreground text-xs">Tekan tombol untuk mensimulasikan siswa maju ke alat IoT</p>
            </div>
          </div>
          <Button onClick={simulateMeasurement} disabled={isSimulating} className="w-full sm:w-auto shrink-0">
            {isSimulating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Activity className="size-4" />
                Simulasi Siswa Maju
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Measurements table */}
      <Card>
        <CardHeader>
          <CardTitle>Hasil Pengukuran ({measurements.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {measurements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Activity className="text-muted-foreground mb-3 size-12" />
              <p className="text-muted-foreground text-sm">Belum ada data pengukuran. Siswa akan muncul di sini setelah melakukan pengukuran di perangkat IoT.</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">No</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Identifikasi</TableHead>
                    <TableHead>Nama Siswa</TableHead>
                    <TableHead className="text-right">Tinggi (cm)</TableHead>
                    <TableHead className="text-right">Berat (kg)</TableHead>
                    <TableHead className="text-right">BMI</TableHead>
                    <TableHead className="text-center">Status BMI</TableHead>
                    <TableHead className="w-32 text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {measurements.map((m, index) => (
                    <TableRow key={m.id} className={m.identify_decision !== 'MATCH' && !m.student_id ? 'bg-orange-50 dark:bg-orange-950/20' : ''}>
                      <TableCell className="text-muted-foreground">{measurements.length - index}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{new Date(m.recorded_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</TableCell>
                      <TableCell>{getDecisionBadge(m.identify_decision)}</TableCell>
                      <TableCell className="font-medium">
                        {m.student_id ? (
                          <span className="flex items-center gap-1">
                            {getStudentName(m.student_id)}
                            {m.identify_decision !== 'MATCH' && (
                              <Badge variant="outline" className="text-xs ml-1">
                                Manual
                              </Badge>
                            )}
                          </span>
                        ) : (
                          <span className="text-muted-foreground italic">Belum di-assign</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono">{m.height_cm?.toFixed(1) ?? '-'}</TableCell>
                      <TableCell className="text-right font-mono">{m.weight_kg.toFixed(1)}</TableCell>
                      <TableCell className="text-right font-mono">{m.bmi_score?.toFixed(2) ?? '-'}</TableCell>
                      <TableCell className="text-center">{m.bmi_category ? <Badge variant={getBmiCategoryVariant(m.bmi_category)}>{getBmiCategoryLabel(m.bmi_category)}</Badge> : '-'}</TableCell>
                      <TableCell className="text-center">
                        {(m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS') && !m.student_id && (
                          <Button size="sm" variant="outline" onClick={() => openAssignDialog(m)}>
                            Assign Siswa
                          </Button>
                        )}
                        {(m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS') && m.student_id && (
                          <Button size="sm" variant="ghost" onClick={() => openAssignDialog(m)} className="text-xs">
                            Ubah
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Student Dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Data ke Siswa</DialogTitle>
            <DialogDescription>
              Pilih siswa yang sesuai dengan data pengukuran ini.
              {assigningMeasurement && (
                <span className="block mt-2 text-foreground">
                  Tinggi: <strong>{assigningMeasurement.height_cm?.toFixed(1)} cm</strong> — Berat: <strong>{assigningMeasurement.weight_kg.toFixed(1)} kg</strong>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Pilih Siswa</Label>
              <Select value={assignStudentId} onValueChange={setAssignStudentId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih siswa" />
                </SelectTrigger>
                <SelectContent>
                  {unassignedStudents.map((student) => (
                    <SelectItem key={student.student_id} value={student.student_id}>
                      {student.full_name} ({student.nisn})
                    </SelectItem>
                  ))}
                  {/* Also allow re-assigning students that were matched if needed */}
                  {assigningMeasurement?.student_id && <SelectItem value={assigningMeasurement.student_id}>{getStudentName(assigningMeasurement.student_id)} (saat ini)</SelectItem>}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleAssign} disabled={!assignStudentId}>
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End Session Dialog */}
      <Dialog open={endSessionOpen} onOpenChange={setEndSessionOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Akhiri Sesi Pengukuran</DialogTitle>
            <DialogDescription>Apakah Anda yakin ingin mengakhiri sesi ini?</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 rounded-lg border bg-muted/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total pengukuran</span>
              <span className="font-medium">{measurements.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Siswa dikenali</span>
              <span className="font-medium text-green-600">{matchCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data belum di-assign</span>
              <span className="font-medium text-orange-600">{measurements.filter((m) => (m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS') && !m.student_id).length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Siswa belum diukur</span>
              <span className="font-medium">
                {unassignedStudents.length} dari {classStudents.length}
              </span>
            </div>
          </div>

          {measurements.filter((m) => (m.identify_decision === 'UNKNOWN' || m.identify_decision === 'AMBIGUOUS') && !m.student_id).length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm dark:border-orange-800 dark:bg-orange-950/30">
              <AlertTriangle className="size-4 text-orange-500 mt-0.5 shrink-0" />
              <p className="text-orange-700 dark:text-orange-400">Masih ada data pengukuran yang belum di-assign ke siswa. Data tersebut tetap tersimpan dan bisa di-assign nanti.</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEndSessionOpen(false)}>
              Lanjutkan Sesi
            </Button>
            <Button variant="destructive" onClick={handleEndSession}>
              <CheckCircle2 className="size-4" />
              Akhiri Sesi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
