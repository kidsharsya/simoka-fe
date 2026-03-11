'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { School } from '@/types/school';

interface DeleteSchoolDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  school: School | null;
  onConfirm: (schoolId: string) => void;
  loading?: boolean;
}

export function DeleteSchoolDialog({ open, onOpenChange, school, onConfirm, loading }: DeleteSchoolDialogProps) {
  if (!school) return null;

  function handleConfirm() {
    onConfirm(school!.school_id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hapus Sekolah</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus sekolah <span className="font-semibold text-foreground">{school.name}</span>? Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={loading}>
            {loading ? 'Menghapus...' : 'Hapus'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
