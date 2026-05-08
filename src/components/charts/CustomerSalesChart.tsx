'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { CustomerChartPoint } from '@/types/sales';
import { formatCurrency } from '@/lib/sales-utils';

interface CustomerSalesChartProps {
  data: CustomerChartPoint[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#6366f1', '#7c3aed', '#4f46e5', '#4338ca', '#3730a3'];

function CustomTooltip({ active, payload }: {
  active?: boolean;
  payload?: Array<{ payload: CustomerChartPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white rounded-xl shadow-lg ring-1 ring-gray-200 p-3 text-sm font-sarabun max-w-xs">
      <p className="font-semibold text-gray-800 mb-1 break-words">{d.customer}</p>
      <p className="text-indigo-600">{formatCurrency(d.sales)}</p>
      <p className="text-gray-500">{d.orders.toLocaleString('th-TH')} ออเดอร์</p>
    </div>
  );
}

function truncateLabel(label: string, maxLen = 18): string {
  return label.length > maxLen ? label.substring(0, maxLen) + '…' : label;
}

export function CustomerSalesChart({ data }: CustomerSalesChartProps) {
  if (data.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="text-base font-semibold text-gray-800 mb-4">ยอดขายตามลูกค้า (Top 10)</h3>
        <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
          ไม่มีข้อมูลสำหรับแสดงกราฟ
        </div>
      </div>
    );
  }

  const chartHeight = Math.max(280, data.length * 40);

  return (
    <div className="chart-card">
      <h3 className="text-base font-semibold text-gray-800 mb-4">ยอดขายตามลูกค้า (Top 10)</h3>
      <div style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={v => `${(v / 1000).toFixed(0)}K`}
              tick={{ fontSize: 11, fontFamily: 'Sarabun, sans-serif', fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="customer"
              width={120}
              tickFormatter={truncateLabel}
              tick={{ fontSize: 11, fontFamily: 'Sarabun, sans-serif', fill: '#374151' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="sales" name="ยอดขาย" radius={[0, 4, 4, 0]} maxBarSize={28}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
