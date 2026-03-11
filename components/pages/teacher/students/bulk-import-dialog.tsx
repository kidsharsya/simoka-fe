'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, Download, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { bulkImportStudents, BulkImportResponse } from '@/lib/students';

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classId: string;
  onSuccess: () => void;
}

export function BulkImportDialog({ open, onOpenChange, classId, onSuccess }: BulkImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BulkImportResponse | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setFile(null);
      setResult(null);
      setError('');
      setLoading(false);
    }
    onOpenChange(nextOpen);
  }

  function downloadTemplate() {
    const data = [
      ['full_name', 'nisn', 'gender', 'birth_date'],
      ['Ahmad Rizki', '0012345678', 'L', '2018-03-15'],
      ['Siti Aisyah', '0012345679', 'P', '2018-07-22'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Template_Import_Siswa.xlsx');
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setResult(null);
    setError('');
    e.target.value = '';
  }

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const res = await bulkImportStudents(classId, file);
      setResult(res);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengimport data siswa.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Data Siswa</DialogTitle>
          <DialogDescription>Upload file XLSX untuk menambahkan beberapa siswa sekaligus.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Instructions */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <p className="text-sm font-medium">Format File XLSX</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>File harus memiliki 4 kolom dengan header:</p>
              <p className="font-mono bg-muted p-1.5 rounded text-xs">full_name, nisn, gender, birth_date</p>
              <p>Gender: L (Laki-laki) atau P (Perempuan). Format tanggal: YYYY-MM-DD.</p>
            </div>
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <Download className="size-4" />
              Download Template XLSX
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileSelect} className="hidden" />
            <Button variant="outline" className="w-full h-20 border-dashed flex flex-col gap-1" onClick={() => fileInputRef.current?.click()}>
              <Upload className="size-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{file?.name || 'Klik untuk pilih file XLSX'}</span>
            </Button>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          {result && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="size-4 shrink-0" />
              Berhasil mengimport {result.created_count} siswa.
            </div>
          )}
        </div>

        <DialogFooter>
          {result ? (
            <Button onClick={() => handleOpenChange(false)}>Tutup</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => handleOpenChange(false)}>
                Batal
              </Button>
              <Button onClick={handleImport} disabled={!file || loading}>
                {loading && <Loader2 className="size-4 animate-spin" />}
                <Upload className="size-4" />
                Import
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
