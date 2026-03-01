'use client';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  total: number;
  limit: number;
  offset: number;
  onPageChange: (offset: number) => void;
}

export function Pagination({ total, limit, offset, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  if (totalPages <= 1) return null;

  function goToPage(page: number) {
    const newOffset = (page - 1) * limit;
    onPageChange(newOffset);
  }

  function getVisiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;

    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-muted-foreground text-sm">
        Menampilkan {Math.min(offset + 1, total)}-{Math.min(offset + limit, total)} dari {total}
      </p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon-sm" onClick={() => goToPage(1)} disabled={currentPage === 1} title="Halaman pertama">
          <ChevronsLeft className="size-4" />
        </Button>
        <Button variant="outline" size="icon-sm" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} title="Halaman sebelumnya">
          <ChevronLeft className="size-4" />
        </Button>

        {visiblePages[0] > 1 && <span className="px-1 text-muted-foreground text-sm">...</span>}

        {visiblePages.map((page) => (
          <Button key={page} variant={page === currentPage ? 'default' : 'outline'} size="icon-sm" onClick={() => goToPage(page)}>
            {page}
          </Button>
        ))}

        {visiblePages[visiblePages.length - 1] < totalPages && <span className="px-1 text-muted-foreground text-sm">...</span>}

        <Button variant="outline" size="icon-sm" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} title="Halaman berikutnya">
          <ChevronRight className="size-4" />
        </Button>
        <Button variant="outline" size="icon-sm" onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages} title="Halaman terakhir">
          <ChevronsRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
