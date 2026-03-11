'use client';

import { useEffect, useState } from 'react';
import { getActiveClasses } from '@/lib/classes';
import { Class } from '@/types/class';

interface UseClassOptionsResult {
  classes: Class[];
  loading: boolean;
}

/**
 * Fetches all active classes for a given school for use in select dropdowns.
 * Uses a large limit to get all classes in one request.
 */
export function useClassOptions(schoolId: string): UseClassOptionsResult {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!schoolId) {
      setClasses([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetch() {
      setLoading(true);
      try {
        const res = await getActiveClasses(schoolId, 200, 0);
        if (!cancelled) {
          setClasses(res.items);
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

  return { classes, loading };
}
