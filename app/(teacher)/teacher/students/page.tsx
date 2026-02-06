import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Data Siswa</h1>
        <p className="text-muted-foreground mt-1">Daftar siswa di kelas Anda</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Siswa</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Halaman ini akan menampilkan daftar siswa dan data kesehatan mereka. Fitur lengkap akan dikembangkan selanjutnya.</p>
        </CardContent>
      </Card>
    </div>
  );
}
