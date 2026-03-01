'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import { Gender, CreateStudentPayload, getGenderLabel } from '@/types/student';

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolId: string;
  classId: string;
  existingNisns: string[];
  onImport: (students: CreateStudentPayload[]) => void;
}

interface ParsedRow {
  full_name: string;
  nisn: string;
  gender: Gender | '';
  birth_date: string;
  errors: string[];
}

function parseGender(value: string): Gender | '' {
  const v = value.trim().toUpperCase();
  if (v === 'L' || v === 'LAKI-LAKI' || v === 'LAKI' || v === 'M' || v === 'MALE') return 'L';
  if (v === 'P' || v === 'PEREMPUAN' || v === 'F' || v === 'FEMALE' || v === 'W' || v === 'WANITA') return 'P';
  return '';
}

function parseDateValue(value: string): string {
  const trimmed = value.trim();
  // Try ISO format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) return trimmed;
  }
  // Try DD/MM/YYYY or DD-MM-YYYY
  const match = trimmed.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const d = new Date(iso);
    if (!isNaN(d.getTime())) return iso;
  }
  return '';
}

function parseCSV(text: string): string[][] {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((line) => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',' || ch === ';') {
          cells.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
    }
    cells.push(current.trim());
    return cells;
  });
}

export function BulkImportDialog({ open, onOpenChange, schoolId, classId, existingNisns, onImport }: BulkImportDialogProps) {
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setParsedRows([]);
      setFileName('');
      setParseError('');
    }
    onOpenChange(nextOpen);
  }

  function downloadTemplate() {
    const BOM = '\uFEFF';
    const headers = 'Nama Lengkap,NISN,Jenis Kelamin (L/P),Tanggal Lahir (DD/MM/YYYY)';
    const example1 = 'Ahmad Rizki,0012345678,L,15/03/2018';
    const example2 = 'Siti Aisyah,0012345679,P,22/07/2018';
    const csvContent = [headers, example1, example2].join('\n');
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Template_Import_Siswa.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseError('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      processCSV(text);
    };
    reader.onerror = () => {
      setParseError('Gagal membaca file. Pastikan file berformat CSV.');
    };
    reader.readAsText(file, 'UTF-8');

    // Reset input so same file can be re-selected
    e.target.value = '';
  }

  function processCSV(text: string) {
    const rows = parseCSV(text);

    if (rows.length === 0) {
      setParseError('File kosong atau tidak valid.');
      return;
    }

    // Detect if first row is header
    const firstRow = rows[0];
    const isHeader = firstRow.some(
      (cell) => cell.toLowerCase().includes('nama') || cell.toLowerCase().includes('nisn') || cell.toLowerCase().includes('gender') || cell.toLowerCase().includes('kelamin') || cell.toLowerCase().includes('lahir'),
    );

    const dataRows = isHeader ? rows.slice(1) : rows;

    if (dataRows.length === 0) {
      setParseError('Tidak ada baris data ditemukan (hanya header).');
      return;
    }

    const nisnsSeen = new Set<string>();
    const parsed: ParsedRow[] = dataRows.map((cells) => {
      const errors: string[] = [];

      const full_name = cells[0]?.trim() ?? '';
      const nisn = cells[1]?.trim() ?? '';
      const genderRaw = cells[2]?.trim() ?? '';
      const birthDateRaw = cells[3]?.trim() ?? '';

      if (!full_name) errors.push('Nama kosong');
      if (!nisn) {
        errors.push('NISN kosong');
      } else if (nisn.length > 20) {
        errors.push('NISN > 20 karakter');
      } else if (existingNisns.includes(nisn)) {
        errors.push('NISN sudah ada');
      } else if (nisnsSeen.has(nisn)) {
        errors.push('NISN duplikat');
      }
      if (nisn) nisnsSeen.add(nisn);

      const gender = parseGender(genderRaw);
      if (!gender) errors.push('Jenis kelamin tidak valid');

      const birth_date = parseDateValue(birthDateRaw);
      if (!birth_date) errors.push('Tanggal lahir tidak valid');

      return { full_name, nisn, gender, birth_date, errors };
    });

    setParsedRows(parsed);
  }

  function removeRow(index: number) {
    setParsedRows((prev) => prev.filter((_, i) => i !== index));
  }

  const validRows = parsedRows.filter((r) => r.errors.length === 0);
  const invalidRows = parsedRows.filter((r) => r.errors.length > 0);

  function handleImport() {
    const students: CreateStudentPayload[] = validRows.map((r) => ({
      school_id: schoolId,
      class_id: classId,
      full_name: r.full_name,
      nisn: r.nisn,
      gender: r.gender as Gender,
      birth_date: r.birth_date,
    }));
    onImport(students);
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Data Siswa</DialogTitle>
          <DialogDescription>Upload file CSV untuk menambahkan beberapa siswa sekaligus.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Instructions */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <p className="text-sm font-medium">Format File CSV</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>File harus memiliki 4 kolom dengan urutan:</p>
              <p className="font-mono bg-muted p-1.5 rounded text-xs">Nama Lengkap, NISN, Jenis Kelamin (L/P), Tanggal Lahir (DD/MM/YYYY)</p>
              <p>Separator: koma (,) atau titik koma (;). Baris pertama boleh berupa header.</p>
            </div>
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <Download className="size-4" />
              Download Template CSV
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <input ref={fileInputRef} type="file" accept=".csv,.txt" onChange={handleFileSelect} className="hidden" />
            <Button variant="outline" className="w-full h-20 border-dashed flex flex-col gap-1" onClick={() => fileInputRef.current?.click()}>
              <Upload className="size-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{fileName || 'Klik untuk pilih file CSV'}</span>
            </Button>
          </div>

          {parseError && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {parseError}
            </div>
          )}

          {/* Preview */}
          {parsedRows.length > 0 && (
            <div className="space-y-3">
              {/* Summary */}
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="outline" className="gap-1">
                  <FileSpreadsheet className="size-3" />
                  {parsedRows.length} baris
                </Badge>
                {validRows.length > 0 && (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="size-3" />
                    {validRows.length} valid
                  </Badge>
                )}
                {invalidRows.length > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="size-3" />
                    {invalidRows.length} bermasalah
                  </Badge>
                )}
              </div>

              {/* Table preview */}
              <div className="overflow-x-auto max-h-64 overflow-y-auto border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">No</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>NISN</TableHead>
                      <TableHead className="w-16">JK</TableHead>
                      <TableHead>Tgl Lahir</TableHead>
                      <TableHead className="w-24 text-center">Status</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedRows.map((row, i) => (
                      <TableRow key={i} className={row.errors.length > 0 ? 'bg-red-50 dark:bg-red-950/20' : ''}>
                        <TableCell className="text-muted-foreground text-xs">{i + 1}</TableCell>
                        <TableCell className="text-sm">{row.full_name || <span className="text-muted-foreground italic">-</span>}</TableCell>
                        <TableCell className="font-mono text-sm">{row.nisn || <span className="text-muted-foreground italic">-</span>}</TableCell>
                        <TableCell className="text-sm">{row.gender ? getGenderLabel(row.gender) : <span className="text-muted-foreground italic">-</span>}</TableCell>
                        <TableCell className="text-sm">
                          {row.birth_date ? new Date(row.birth_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : <span className="text-muted-foreground italic">-</span>}
                        </TableCell>
                        <TableCell className="text-center">
                          {row.errors.length === 0 ? (
                            <Badge variant="success" className="text-xs">
                              OK
                            </Badge>
                          ) : (
                            <span className="text-destructive text-xs" title={row.errors.join(', ')}>
                              {row.errors[0]}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon-sm" onClick={() => removeRow(i)} title="Hapus baris">
                            <Trash2 className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {invalidRows.length > 0 && <p className="text-xs text-muted-foreground">Baris bermasalah akan dilewati. Hanya {validRows.length} baris valid yang akan diimport.</p>}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleImport} disabled={validRows.length === 0}>
            <Upload className="size-4" />
            Import {validRows.length > 0 ? `${validRows.length} Siswa` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
