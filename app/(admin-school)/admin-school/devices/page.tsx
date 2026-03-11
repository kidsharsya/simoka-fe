'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import { DeviceTable } from '@/components/pages/admin-school/devices';
import { getCurrentUser } from '@/lib/auth';
import { getSchoolDevices } from '@/lib/devices';
import { Device } from '@/types/device';

const LIMIT = 20;

export default function DevicesPage() {
  const currentUser = getCurrentUser();
  const schoolId = currentUser?.school_id ?? '';

  const [devices, setDevices] = useState<Device[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  async function fetchDevices(currentOffset = offset) {
    setLoading(true);
    try {
      const res = await getSchoolDevices(schoolId, LIMIT, currentOffset);
      setDevices(res.items);
      setTotal(res.total);
    } catch {
      // handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (schoolId) fetchDevices(offset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, schoolId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Perangkat IOT</h1>
        <p className="text-muted-foreground mt-1 text-sm">Daftar perangkat IOT yang terdaftar di sekolah Anda</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Perangkat ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <DeviceTable devices={devices} offset={offset} />
              <Pagination total={total} limit={LIMIT} offset={offset} onPageChange={setOffset} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
