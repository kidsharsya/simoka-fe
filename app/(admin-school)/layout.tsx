'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/data/users';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { Loader2 } from 'lucide-react';

export default function AdminSchoolLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = getCurrentUser();

      if (!currentUser) {
        router.push('/login');
        return;
      }

      if (currentUser.role !== 'ADMIN_SCHOOL') {
        router.push('/login');
        return;
      }

      setUser(currentUser);
      setIsLoading(false);
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Sidebar role="ADMIN_SCHOOL" />
      <div className="ml-64">
        <Header username={user.username} role={user.role} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
