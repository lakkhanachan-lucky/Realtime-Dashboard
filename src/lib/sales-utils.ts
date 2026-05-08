import type {
  SalesRecord,
  KpiMetrics,
  MonthlyChartPoint,
  CustomerChartPoint,
  FilterState,
} from '@/types/sales';

const THAI_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

export function formatThaiMonth(date: Date): string {
  const be = date.getFullYear() + 543;
  return `${THAI_MONTHS[date.getMonth()]} ${be}`;
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('th-TH').format(n);
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function computeKpis(rows: SalesRecord[]): KpiMetrics {
  const totalSales = rows.reduce((sum, r) => sum + r.total, 0);
  const totalOrders = rows.length;
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  const byCustomer = new Map<string, number>();
  rows.forEach(r => {
    if (!r.customer) return;
    byCustomer.set(r.customer, (byCustomer.get(r.customer) ?? 0) + r.total);
  });

  let topCustomer = '-';
  let topCustomerTotal = 0;
  byCustomer.forEach((total, name) => {
    if (total > topCustomerTotal) {
      topCustomerTotal = total;
      topCustomer = name;
    }
  });

  return { totalSales, totalOrders, avgOrderValue, topCustomer, topCustomerTotal };
}

export function buildMonthlyData(rows: SalesRecord[]): MonthlyChartPoint[] {
  const map = new Map<string, { sales: number; orders: number; date: Date }>();

  rows.forEach(r => {
    if (!r.date) return;
    const key = getMonthKey(r.date);
    const existing = map.get(key);
    if (existing) {
      existing.sales += r.total;
      existing.orders += 1;
    } else {
      map.set(key, { sales: r.total, orders: 1, date: r.date });
    }
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, val]) => ({
      month: formatThaiMonth(val.date),
      monthKey: key,
      sales: val.sales,
      orders: val.orders,
    }));
}

export function buildCustomerData(rows: SalesRecord[], topN = 10): CustomerChartPoint[] {
  const map = new Map<string, { sales: number; orders: number }>();

  rows.forEach(r => {
    const name = r.customer || 'ไม่ระบุ';
    const existing = map.get(name);
    if (existing) {
      existing.sales += r.total;
      existing.orders += 1;
    } else {
      map.set(name, { sales: r.total, orders: 1 });
    }
  });

  return Array.from(map.entries())
    .sort(([, a], [, b]) => b.sales - a.sales)
    .slice(0, topN)
    .map(([customer, val]) => ({ customer, ...val }));
}

export function getAvailableMonths(rows: SalesRecord[]): Array<{ key: string; label: string }> {
  const seen = new Set<string>();
  const result: Array<{ key: string; label: string }> = [];

  rows
    .filter(r => r.date !== null)
    .sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0))
    .forEach(r => {
      if (!r.date) return;
      const key = getMonthKey(r.date);
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ key, label: formatThaiMonth(r.date) });
      }
    });

  return result;
}

export function filterRows(rows: SalesRecord[], filter: FilterState): SalesRecord[] {
  const search = filter.search.trim().toLowerCase();
  return rows.filter(r => {
    if (search) {
      const haystack = [r.customer, r.product, r.salesperson, r.status]
        .join(' ')
        .toLowerCase()
        .normalize('NFC');
      if (!haystack.includes(search.normalize('NFC'))) return false;
    }
    if (filter.month && r.date) {
      if (getMonthKey(r.date) !== filter.month) return false;
    }
    return true;
  });
}

export function paginateRows<T>(rows: T[], page: number, pageSize: number): T[] {
  return rows.slice(page * pageSize, (page + 1) * pageSize);
}
