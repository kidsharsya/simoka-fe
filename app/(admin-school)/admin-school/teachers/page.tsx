import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TeachersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Kelola Guru</h1>
        <p className="text-muted-foreground mt-1">Daftar guru yang terdaftar di sekolah Anda</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Guru</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Halaman ini akan menampilkan daftar guru di sekolah Anda. Fitur lengkap akan dikembangkan selanjutnya.</p>
        </CardContent>
      </Card>
    </div>
  );
}
