'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Heart, LayoutDashboard, School, Users, Settings, GraduationCap, Activity, LucideIcon, X, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/data/users';

interface SidebarProps {
  role: UserRole;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface MenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const menuByRole: Record<UserRole, MenuItem[]> = {
  SUPER_ADMIN: [
    { label: 'Dashboard', href: '/super-admin/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Sekolah', href: '/super-admin/schools', icon: School },
    { label: 'Kelola Pengguna', href: '/super-admin/users', icon: Users },
    { label: 'Perangkat IOT', href: '/super-admin/devices', icon: Settings },
  ],
  ADMIN_SCHOOL: [
    { label: 'Dashboard', href: '/admin-school/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Guru', href: '/admin-school/teachers', icon: Users },
    { label: 'Kelola Kelas', href: '/admin-school/classes', icon: School },
    { label: 'Kelola Siswa', href: '/admin-school/students', icon: GraduationCap },
    { label: 'Perangkat IOT', href: '/admin-school/devices', icon: Settings },
    { label: 'Data Pengukuran', href: '/admin-school/measurements', icon: Activity },
  ],
  TEACHER: [
    { label: 'Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Data Siswa', href: '/teacher/students', icon: GraduationCap },
    { label: 'Live Measurements', href: '/teacher/measurements', icon: Activity },
    { label: 'Data Pengukuran', href: '/teacher/measurements-data', icon: Database },
  ],
};

export function Sidebar({ role, open, onOpenChange }: SidebarProps) {
  const pathname = usePathname();
  const menuItems = menuByRole[role] || [];

  function closeMobile() {
    onOpenChange?.(false);
  }

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div className={cn('fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0 pointer-events-none')} onClick={closeMobile} aria-hidden="true" />

      <aside className={cn('w-64 bg-white border-r h-screen fixed left-0 top-0 flex flex-col z-50 transition-transform duration-300 ease-in-out', 'md:translate-x-0', open ? 'translate-x-0' : '-translate-x-full md:translate-x-0')}>
        <div className="p-4 border-b flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-lg font-bold">My SIMOKA</span>
          </Link>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={closeMobile}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMobile}
                    className={cn('flex items-center gap-3 px-3 py-2 rounded-lg transition-colors', isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground hover:text-foreground')}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t text-xs text-muted-foreground">
          <p>&copy; 2026 My SIMOKA</p>
        </div>
      </aside>
    </>
  );
}
