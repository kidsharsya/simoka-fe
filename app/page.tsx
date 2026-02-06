import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Scale, Ruler, Users, School, BarChart3, Heart } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">My SIMOKA</span>
          </div>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-cover bg-center bg-no-repeat relative" style={{ backgroundImage: "url('/images/hero-image.webp')" }}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">Sistem Monitoring Kesehatan Anak</h1>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">Solusi IOT terintegrasi untuk pengukuran dan pemantauan berat badan serta tinggi badan siswa di sekolah-sekolah</p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">Mulai Sekarang</Button>
            </Link>
            <Button size="lg" variant="outline" className="text-black border-white hover:bg-gray-200 hover:text-black">
              Pelajari Lebih Lanjut
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Fitur Unggulan</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Scale className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Pengukuran Berat Badan</CardTitle>
                <CardDescription>Timbangan digital terintegrasi dengan akurasi tinggi untuk pengukuran berat badan siswa</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Ruler className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Pengukuran Tinggi Badan</CardTitle>
                <CardDescription>Sensor tinggi badan otomatis dengan teknologi IoT untuk hasil yang presisi</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <BarChart3 className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Monitoring & Laporan</CardTitle>
                <CardDescription>Dashboard real-time dan laporan perkembangan kesehatan siswa yang komprehensif</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-muted py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Mengapa Memilih SIMOKA?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Activity className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Real-time Data</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">Data terkirim secara otomatis ke sistem setelah pengukuran</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Multi-Role Access</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">Akses berbeda untuk Admin, Guru, dan Manajemen Sekolah</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <School className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Multi-Sekolah</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">Satu platform untuk mengelola banyak sekolah sekaligus</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Heart className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Kesehatan Anak</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">Pemantauan tumbuh kembang anak untuk masa depan yang sehat</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Demo Credentials Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Demo Akun</h2>
          <p className="text-center text-muted-foreground mb-8">Gunakan akun berikut untuk mencoba aplikasi:</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Super Admin</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p>
                  <strong>Email:</strong> superadmin@simoka.id
                </p>
                <p>
                  <strong>Password:</strong> superadmin123
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Admin Sekolah</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p>
                  <strong>Email:</strong> admin@sekolah.id
                </p>
                <p>
                  <strong>Password:</strong> adminsekolah123
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Guru</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p>
                  <strong>Email:</strong> guru@sekolah.id
                </p>
                <p>
                  <strong>Password:</strong> guru123
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart className="h-6 w-6" />
                <span className="text-lg font-bold">My SIMOKA</span>
              </div>
              <p className="text-sm opacity-80">Sistem Monitoring Kesehatan Anak untuk sekolah-sekolah di Indonesia</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Kontak</h3>
              <p className="text-sm opacity-80">Email: info@simoka.id</p>
              <p className="text-sm opacity-80">Telepon: (021) 1234-5678</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Tautan</h3>
              <ul className="text-sm opacity-80 space-y-2">
                <li>
                  <Link href="/login" className="hover:underline">
                    Login
                  </Link>
                </li>
                <li>
                  <a href="#" className="hover:underline">
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:underline">
                    Kebijakan Privasi
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm opacity-80">
            <p>&copy; 2026 My SIMOKA. Hak cipta dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
