'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ScanFace, CheckCircle2, Loader2, XCircle, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getCurrentUser } from '@/lib/auth';
import { initialStudents } from '@/data/students';
import { initialFaceTemplates } from '@/data/face-templates';
import { initialDevices } from '@/data/devices';
import { Student } from '@/types/student';
import { FaceTemplate } from '@/types/face-template';

type RegistrationStatus = 'idle' | 'processing' | 'success' | 'error';

export default function FaceRegistrationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deviceId = searchParams.get('device') ?? '';

  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';
  const classId = currentUser?.class_id ?? '';

  const device = initialDevices.find((d) => d.device_id === deviceId);

  const classStudents = initialStudents.filter((s) => s.school_id === schoolId && s.class_id === classId && s.is_active);

  const [faceTemplates, setFaceTemplates] = useState<FaceTemplate[]>(() => initialFaceTemplates.filter((ft) => ft.school_id === schoolId));

  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [status, setStatus] = useState<RegistrationStatus>('idle');

  const hasFace = useCallback(
    (studentId: string): boolean => {
      return faceTemplates.some((ft) => ft.student_id === studentId && ft.is_active);
    },
    [faceTemplates],
  );

  const registeredCount = classStudents.filter((s) => hasFace(s.student_id)).length;

  function startRegistration(student: Student) {
    setActiveStudent(student);
    setStatus('idle');
    setRegistrationOpen(true);
  }

  const processRegistration = useCallback(() => {
    if (!activeStudent) return;

    setStatus('processing');

    // Simulate IoT face capture (2-3 seconds)
    const delay = 2000 + Math.random() * 1000;
    setTimeout(() => {
      // 90% success rate simulation
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        const isUpdate = hasFace(activeStudent.student_id);

        if (isUpdate) {
          setFaceTemplates((prev) => prev.map((ft) => (ft.student_id === activeStudent.student_id && ft.is_active ? { ...ft, model_version: 'v1.1', created_at: new Date().toISOString() } : ft)));
        } else {
          const newTemplate: FaceTemplate = {
            id: `ft${Date.now()}`,
            school_id: schoolId,
            student_id: activeStudent.student_id,
            model_version: 'v1.0',
            embedding: Array(512).fill(Math.random() * 0.1),
            is_active: true,
            created_at: new Date().toISOString(),
          };
          setFaceTemplates((prev) => [...prev, newTemplate]);
        }

        setStatus('success');
      } else {
        setStatus('error');
      }
    }, delay);
  }, [activeStudent, schoolId, hasFace]);

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen && status !== 'processing') {
      setRegistrationOpen(false);
      setActiveStudent(null);
      setStatus('idle');
    }
  }

  function handleEndSession() {
    router.push('/teacher/students');
  }

  if (!device) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/teacher/students')}>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <Button variant="ghost" size="icon" className="shrink-0" onClick={() => router.push('/teacher/students')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <h1 className="text-xl md:text-3xl font-bold">Registrasi Wajah</h1>
            <p className="text-muted-foreground mt-1 text-xs md:text-sm">
              Perangkat: <span className="font-medium text-foreground">{device.name}</span>
            </p>
          </div>
        </div>
        <Button variant="destructive" size="sm" className="sm:size-default self-end sm:self-auto shrink-0" onClick={handleEndSession}>
          Akhiri Sesi
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-3 md:px-6">
            <CardTitle className="text-xs md:text-sm font-medium">Total Siswa</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3 md:px-6">
            <div className="text-lg md:text-2xl font-bold">{classStudents.length}</div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-3 md:px-6">
            <CardTitle className="text-xs md:text-sm font-medium text-green-600">Sudah Terdaftar</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3 md:px-6">
            <div className="text-lg md:text-2xl font-bold text-green-600">{registeredCount}</div>
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardHeader className="pb-1 pt-3 px-3 md:px-6">
            <CardTitle className="text-xs md:text-sm font-medium text-orange-600">Belum Terdaftar</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3 md:px-6">
            <div className="text-lg md:text-2xl font-bold text-orange-600">{classStudents.length - registeredCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Siswa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">No</TableHead>
                  <TableHead>NISN</TableHead>
                  <TableHead>Nama Lengkap</TableHead>
                  <TableHead className="w-40 text-center">Status FR</TableHead>
                  <TableHead className="w-40 text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classStudents.map((student, index) => {
                  const registered = hasFace(student.student_id);
                  return (
                    <TableRow key={student.student_id}>
                      <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                      <TableCell className="font-mono text-sm">{student.nisn}</TableCell>
                      <TableCell className="font-medium">{student.full_name}</TableCell>
                      <TableCell className="text-center">
                        {registered ? (
                          <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                            Terdaftar
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            Belum
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button size="sm" variant={registered ? 'outline' : 'default'} onClick={() => startRegistration(student)}>
                          <ScanFace className="size-4" />
                          {registered ? 'Update' : 'Daftarkan'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Registration Status Dialog */}
      <Dialog open={registrationOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{hasFace(activeStudent?.student_id ?? '') ? 'Update Wajah' : 'Registrasi Wajah'}</DialogTitle>
            <DialogDescription>
              {activeStudent?.full_name} — NISN: {activeStudent?.nisn}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            {status === 'idle' && (
              <>
                <ScanFace className="size-16 text-muted-foreground" />
                <p className="text-muted-foreground text-sm text-center">
                  Pastikan siswa sudah berada di depan perangkat <span className="font-medium text-foreground">{device.name}</span>, lalu klik tombol di bawah.
                </p>
              </>
            )}

            {status === 'processing' && (
              <>
                <Loader2 className="size-16 text-primary animate-spin" />
                <p className="text-primary font-medium">Memproses Registrasi...</p>
                <p className="text-muted-foreground text-sm text-center">Sedang menangkap data wajah dari perangkat. Mohon tunggu...</p>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircle2 className="size-16 text-green-500" />
                <p className="text-green-600 font-medium">Wajah {activeStudent?.full_name} Berhasil Disimpan</p>
                <p className="text-muted-foreground text-sm text-center">Data wajah telah berhasil direkam dan disimpan ke sistem.</p>
              </>
            )}

            {status === 'error' && (
              <>
                <XCircle className="size-16 text-destructive" />
                <p className="text-destructive font-medium">Gagal Merekam Wajah</p>
                <p className="text-muted-foreground text-sm text-center">Terjadi kesalahan saat menangkap data wajah. Silakan coba lagi.</p>
              </>
            )}
          </div>

          <DialogFooter>
            {status === 'idle' && (
              <>
                <Button variant="outline" onClick={() => handleDialogOpenChange(false)}>
                  Batal
                </Button>
                <Button onClick={processRegistration}>
                  <ScanFace className="size-4" />
                  Mulai Rekam Wajah
                </Button>
              </>
            )}

            {status === 'processing' && (
              <Button disabled>
                <Loader2 className="size-4 animate-spin" />
                Memproses...
              </Button>
            )}

            {status === 'success' && <Button onClick={() => handleDialogOpenChange(false)}>Selesai</Button>}

            {status === 'error' && (
              <>
                <Button variant="outline" onClick={() => handleDialogOpenChange(false)}>
                  Batal
                </Button>
                <Button onClick={processRegistration}>
                  <RefreshCw className="size-4" />
                  Coba Lagi
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
