'use client';

import { useEffect, useState } from 'react';
import { getSchools } from '@/lib/schools';
import { School } from '@/types/school';

interface UseSchoolOptionsResult {
  schools: School[];
  loading: boolean;
}

/**
 * Fetches all active schools for use in select dropdowns.
 * Uses a large limit to get all schools in one request.
 * Only fetches once on mount; re-fetches when `refreshKey` changes.
 */
export function useSchoolOptions(refreshKey?: number): UseSchoolOptionsResult {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      setLoading(true);
      try {
        // Fetch with large limit to get all schools for dropdown
        const res = await getSchools(200, 0);
        if (!cancelled) {
          setSchools(res.items.filter((s) => s.is_active));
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
  }, [refreshKey]);

  return { schools, loading };
}
