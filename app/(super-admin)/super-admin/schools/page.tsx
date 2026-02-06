import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SchoolsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Kelola Sekolah</h1>
        <p className="text-muted-foreground mt-1">Daftar sekolah yang terdaftar dalam sistem SIMOKA</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Sekolah</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Halaman ini akan menampilkan daftar sekolah yang terdaftar. Fitur lengkap akan dikembangkan selanjutnya.</p>
        </CardContent>
      </Card>
    </div>
  );
}
