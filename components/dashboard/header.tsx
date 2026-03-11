'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Menu, User } from 'lucide-react';
import { logout, getRoleLabel } from '@/lib/auth';
import { UserRole } from '@/data/users';

interface HeaderProps {
  username: string;
  fullName?: string;
  role: UserRole;
  onMenuClick?: () => void;
}

export function Header({ username, fullName, role, onMenuClick }: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <h2 className="font-semibold text-sm md:text-base">{getRoleLabel(role)}</h2>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4 text-muted-foreground hidden sm:block" />
          <span className="font-medium hidden sm:inline">{fullName ?? username}</span>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
