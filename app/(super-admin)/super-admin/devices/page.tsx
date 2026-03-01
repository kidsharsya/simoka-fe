'use client';
// import { Plus } from 'lucide-react';
// import { Button } from '@/components/ui/button';

export default function DevicesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kelola Perangkat IOT</h1>
          <p className="text-muted-foreground mt-1">Daftar perangkat IOT yang terdaftar dalam sistem SIMOKA</p>
        </div>
        {/* <Button>
          <Plus className="size-4" />
          Tambah Perangkat
        </Button> */}
      </div>
    </div>
  );
}
