import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Scale, Ruler, BarChart3 } from 'lucide-react';

export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Halo Guru!</h1>
        <p className="text-muted-foreground mt-1">Selamat datang di dashboard Guru SIMOKA</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Siswa Kelas</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">Siswa di kelas Anda</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Berat Rata-rata</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32 kg</div>
            <p className="text-xs text-muted-foreground">Berat badan siswa</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tinggi Rata-rata</CardTitle>
            <Ruler className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">125 cm</div>
            <p className="text-xs text-muted-foreground">Tinggi badan siswa</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pengukuran</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">56</div>
            <p className="text-xs text-muted-foreground">Total pengukuran bulan ini</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan Kelas</CardTitle>
          <CardDescription>Anda memiliki akses untuk melihat dan menginput data kesehatan siswa di kelas Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Sebagai Guru, Anda dapat melihat data siswa di kelas Anda, melakukan pengukuran berat dan tinggi badan, serta melihat perkembangan kesehatan setiap siswa.</p>
        </CardContent>
      </Card>
    </div>
  );
}
