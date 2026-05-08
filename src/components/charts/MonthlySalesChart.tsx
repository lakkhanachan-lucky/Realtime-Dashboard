'use client';

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { MonthlyChartPoint } from '@/types/sales';
import { formatCurrency } from '@/lib/sales-utils';

interface MonthlySalesChartProps {
  data: MonthlyChartPoint[];
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg ring-1 ring-gray-200 p-3 text-sm font-sarabun">
      <p className="font-semibold text-gray-800 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}:{' '}
          {p.name === 'ยอดขาย'
            ? formatCurrency(p.value)
            : p.value.toLocaleString('th-TH') + ' ออเดอร์'}
        </p>
      ))}
    </div>
  );
}

export function MonthlySalesChart({ data }: MonthlySalesChartProps) {
  if (data.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="text-base font-semibold text-gray-800 mb-4">ยอดขายรายเดือน</h3>
        <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
          ไม่มีข้อมูลสำหรับแสดงกราฟ
        </div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <h3 className="text-base font-semibold text-gray-800 mb-4">ยอดขายรายเดือน</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fontFamily: 'Sarabun, sans-serif', fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tickFormatter={v => `${(v / 1000).toFixed(0)}K`}
              tick={{ fontSize: 11, fontFamily: 'Sarabun, sans-serif', fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fontFamily: 'Sarabun, sans-serif', fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
              width={35}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px', fontFamily: 'Sarabun, sans-serif', paddingTop: '12px' }}
            />
            <Bar
              yAxisId="left"
              dataKey="sales"
              name="ยอดขาย"
              fill="#6366f1"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              name="ออเดอร์"
              stroke="#10b981"
              strokeWidth={2.5}
              dot={{ fill: '#10b981', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
