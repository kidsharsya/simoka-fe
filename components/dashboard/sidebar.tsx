'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Heart, LayoutDashboard, School, Users, Settings, GraduationCap, Activity, LucideIcon } from 'lucide-react';
import { UserRole } from '@/data/users';

interface SidebarProps {
  role: UserRole;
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
  ],
  ADMIN_SCHOOL: [
    { label: 'Dashboard', href: '/admin-school/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Guru', href: '/admin-school/teachers', icon: Users },
  ],
  TEACHER: [
    { label: 'Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Data Siswa', href: '/teacher/students', icon: GraduationCap },
  ],
};

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const menuItems = menuByRole[role] || [];

  return (
    <aside className="w-64 bg-white border-r h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-4 border-b">
        <Link href="/" className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-primary" />
          <span className="text-lg font-bold">My SIMOKA</span>
        </Link>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link href={item.href} className={cn('flex items-center gap-3 px-3 py-2 rounded-lg transition-colors', isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground hover:text-foreground')}>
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
  );
}
