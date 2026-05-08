'use client';

import type { SalesRecord } from '@/types/sales';
import { formatCurrency } from '@/lib/sales-utils';

interface SalesTableProps {
  rows: SalesRecord[];
  columns: string[];
}

const STATUS_COLORS: Record<string, string> = {
  'สำเร็จ': 'bg-emerald-100 text-emerald-700',
  'success': 'bg-emerald-100 text-emerald-700',
  'completed': 'bg-emerald-100 text-emerald-700',
  'รอดำเนินการ': 'bg-amber-100 text-amber-700',
  'pending': 'bg-amber-100 text-amber-700',
  'ยกเลิก': 'bg-red-100 text-red-700',
  'cancelled': 'bg-red-100 text-red-700',
  'canceled': 'bg-red-100 text-red-700',
};

function StatusBadge({ value }: { value: string }) {
  const cls = STATUS_COLORS[value.toLowerCase()] ?? STATUS_COLORS[value] ?? 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {value}
    </span>
  );
}

function formatCellValue(col: string, record: SalesRecord): React.ReactNode {
  const colLower = col.toLowerCase();

  if (colLower === 'วันที่' || colLower === 'date') {
    if (!record.date) return <span className="text-gray-300">—</span>;
    const be = record.date.getFullYear() + 543;
    return record.date.toLocaleDateString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).replace(String(record.date.getFullYear()), String(be));
  }

  if (colLower === 'สถานะ' || colLower === 'status') {
    const v = String(record.raw[col] ?? '');
    if (!v) return <span className="text-gray-300">—</span>;
    return <StatusBadge value={v} />;
  }

  if (
    colLower === 'ยอดขาย' || colLower === 'ยอดรวม' || colLower === 'total' || colLower === 'amount' ||
    colLower === 'ราคาต่อหน่วย' || colLower === 'ราคา' || colLower === 'unit price'
  ) {
    const n = Number(record.raw[col]);
    if (isNaN(n) || record.raw[col] === null) return <span className="text-gray-300">—</span>;
    return <span className="font-medium text-gray-900">{formatCurrency(n)}</span>;
  }

  const v = record.raw[col];
  if (v === null || v === undefined || v === '') return <span className="text-gray-300">—</span>;
  return <span>{String(v)}</span>;
}

export function SalesTable({ rows, columns }: SalesTableProps) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <div className="text-4xl mb-3">🔍</div>
        <p className="font-medium">ไม่พบข้อมูล</p>
        <p className="text-sm mt-1">ลองเปลี่ยนเงื่อนไขการค้นหา</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr className="bg-gray-50">
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-12">
              #
            </th>
            {columns.map(col => (
              <th
                key={col}
                className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {rows.map((record, idx) => (
            <tr key={record.id} className="table-row-hover">
              <td className="px-4 py-3 text-sm text-gray-400">{Number(record.id) + 1}</td>
              {columns.map(col => (
                <td key={col} className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                  {formatCellValue(col, record)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
