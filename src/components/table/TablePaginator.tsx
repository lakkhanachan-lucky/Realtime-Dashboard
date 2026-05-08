'use client';

interface TablePaginatorProps {
  page: number;
  totalRows: number;
  pageSize: number;
  onChange: (page: number) => void;
}

export function TablePaginator({ page, totalRows, pageSize, onChange }: TablePaginatorProps) {
  const totalPages = Math.ceil(totalRows / pageSize);
  if (totalPages <= 1) return null;

  const start = page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalRows);

  const getPages = (): (number | '...')[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i);
    const pages: (number | '...')[] = [0];
    if (page > 2) pages.push('...');
    for (let i = Math.max(1, page - 1); i <= Math.min(totalPages - 2, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 3) pages.push('...');
    pages.push(totalPages - 1);
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
      <p className="text-sm text-gray-500">
        แสดง {start.toLocaleString('th-TH')}–{end.toLocaleString('th-TH')} จาก {totalRows.toLocaleString('th-TH')} รายการ
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
          className="px-2.5 py-1.5 rounded-lg text-sm text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ‹ ก่อนหน้า
        </button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="px-2 py-1 text-sm text-gray-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-gray-50 ring-1 ring-gray-300'
              }`}
            >
              {(p + 1).toLocaleString('th-TH')}
            </button>
          )
        )}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="px-2.5 py-1.5 rounded-lg text-sm text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ถัดไป ›
        </button>
      </div>
    </div>
  );
}
