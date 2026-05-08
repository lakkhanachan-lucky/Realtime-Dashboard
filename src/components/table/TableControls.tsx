'use client';

interface Month {
  key: string;
  label: string;
}

interface TableControlsProps {
  search: string;
  month: string;
  months: Month[];
  onSearchChange: (v: string) => void;
  onMonthChange: (v: string) => void;
  totalRows: number;
  filteredRows: number;
}

export function TableControls({
  search,
  month,
  months,
  onSearchChange,
  onMonthChange,
  totalRows,
  filteredRows,
}: TableControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="ค้นหาลูกค้า, สินค้า, พนักงาน..."
            className="input-field pl-9 w-full sm:w-72"
          />
        </div>
        <select
          value={month}
          onChange={e => onMonthChange(e.target.value)}
          className="select-field w-full sm:w-44"
        >
          <option value="">ทุกเดือน</option>
          {months.map(m => (
            <option key={m.key} value={m.key}>{m.label}</option>
          ))}
        </select>
      </div>
      <p className="text-sm text-gray-500 whitespace-nowrap">
        {filteredRows < totalRows
          ? `แสดง ${filteredRows.toLocaleString('th-TH')} / ${totalRows.toLocaleString('th-TH')} รายการ`
          : `ทั้งหมด ${totalRows.toLocaleString('th-TH')} รายการ`}
      </p>
    </div>
  );
}
