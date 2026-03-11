'use client';

import { useEffect, useState } from 'react';
import { getUsers } from '@/lib/users';
import { User } from '@/types/user';

interface UseTeacherOptionsResult {
  teachers: User[];
  loading: boolean;
}

/**
 * Fetches all active teachers for a given school for use in select dropdowns.
 * Uses a large limit to get all teachers in one request.
 */
export function useTeacherOptions(schoolId: string): UseTeacherOptionsResult {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) {
      setTeachers([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetch() {
      setLoading(true);
      try {
        const res = await getUsers(200, 0, { role: 'TEACHER', school_id: schoolId });
        if (!cancelled) {
          setTeachers(res.items.filter((u) => u.is_active));
        }
      } catch {
        // handled by apiFetch
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetch();
    return () => {
      cancelled = true;
    };
  }, [schoolId]);

  return { teachers, loading };
}
