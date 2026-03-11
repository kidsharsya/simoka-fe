'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Class } from '@/types/class';

interface DeleteClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classData: Class | null;
  onConfirm: (classId: string) => void;
  loading?: boolean;
}

export function DeleteClassDialog({ open, onOpenChange, classData, onConfirm, loading }: DeleteClassDialogProps) {
  if (!classData) return null;

  function handleConfirm() {
    onConfirm(classData!.class_id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hapus Kelas</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus <span className="font-semibold text-foreground">{classData.name}</span> ({classData.academic_year})? Tindakan ini tidak dapat dibatalkan.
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
