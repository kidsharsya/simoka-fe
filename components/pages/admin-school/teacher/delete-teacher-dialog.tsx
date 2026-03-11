'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { User } from '@/types/user';

interface DeleteTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher: User | null;
  onConfirm: (userId: string) => void;
  loading?: boolean;
}

export function DeleteTeacherDialog({ open, onOpenChange, teacher, onConfirm, loading }: DeleteTeacherDialogProps) {
  if (!teacher) return null;

  function handleConfirm() {
    onConfirm(teacher!.user_id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hapus Guru</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus guru <span className="font-semibold text-foreground">{teacher.full_name}</span>? Tindakan ini tidak dapat dibatalkan.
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
