'use client';

import { useState, useMemo } from 'react';
import { useSalesData } from '@/hooks/useSalesData';
import { KpiCard } from '@/components/ui/KpiCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { RefreshCountdown } from '@/components/ui/RefreshCountdown';
import { MonthlySalesChart } from '@/components/charts/MonthlySalesChart';
import { CustomerSalesChart } from '@/components/charts/CustomerSalesChart';
import { TableControls } from '@/components/table/TableControls';
import { SalesTable } from '@/components/table/SalesTable';
import { TablePaginator } from '@/components/table/TablePaginator';
import {
  computeKpis,
  buildMonthlyData,
  buildCustomerData,
  getAvailableMonths,
  filterRows,
  paginateRows,
  formatCurrency,
  formatNumber,
} from '@/lib/sales-utils';

const PAGE_SIZE = 10;

export function Dashboard() {
  const { data, isLoading, isRefreshing, error, countdown, lastUpdated, refresh } = useSalesData();

  const [search, setSearch] = useState('');
  const [month, setMonth] = useState('');
  const [page, setPage] = useState(0);

  const handleSearchChange = (v: string) => { setSearch(v); setPage(0); };
  const handleMonthChange = (v: string) => { setMonth(v); setPage(0); };

  // Compute derived data
  const kpis = useMemo(() => data ? computeKpis(data.rows) : null, [data]);
  const months = useMemo(() => data ? getAvailableMonths(data.rows) : [], [data]);

  const filtered = useMemo(
    () => data ? filterRows(data.rows, { search, month, page, pageSize: PAGE_SIZE }) : [],
    [data, search, month, page]
  );

  const paginated = useMemo(
    () => paginateRows(filtered, page, PAGE_SIZE),
    [filtered, page]
  );

  const monthlyData = useMemo(
    () => data ? buildMonthlyData(month ? filtered : data.rows) : [],
    [data, filtered, month]
  );

  const customerData = useMemo(
    () => data ? buildCustomerData(filtered) : [],
    [filtered]
  );

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              📊 Dashboard ยอดขายปี 2569
            </h1>
            <p className="text-sm text-gray-500">ข้อมูลเรียลไทม์จาก Google Sheet</p>
          </div>
          <RefreshCountdown
            countdown={countdown}
            lastUpdated={lastUpdated}
            isRefreshing={isRefreshing}
            onRefresh={refresh}
          />
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Error banner — non-blocking, shows stale data beneath */}
        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {data && (
          <>
            {/* KPI Cards */}
            <section>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                  label="ยอดขายรวม"
                  value={kpis ? formatCurrency(kpis.totalSales) : '—'}
                  icon="💰"
                  color="emerald"
                />
                <KpiCard
                  label="จำนวนออเดอร์"
                  value={kpis ? formatNumber(kpis.totalOrders) : '—'}
                  subValue="รายการทั้งหมด"
                  icon="📦"
                  color="blue"
                />
                <KpiCard
                  label="มูลค่าเฉลี่ย/ออเดอร์"
                  value={kpis ? formatCurrency(kpis.avgOrderValue) : '—'}
                  icon="📊"
                  color="violet"
                />
                <KpiCard
                  label="ลูกค้าสูงสุด"
                  value={kpis?.topCustomer ?? '—'}
                  subValue={kpis && kpis.topCustomerTotal > 0 ? formatCurrency(kpis.topCustomerTotal) : undefined}
                  icon="🏆"
                  color="amber"
                />
              </div>
            </section>

            {/* Charts */}
            <section>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <MonthlySalesChart data={monthlyData} />
                <CustomerSalesChart data={customerData} />
              </div>
            </section>

            {/* Data Table */}
            <section className="chart-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-800">รายละเอียดยอดขาย</h2>
                {isRefreshing && (
                  <span className="text-xs text-indigo-600 flex items-center gap-1">
                    <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    กำลังอัพเดท...
                  </span>
                )}
              </div>
              <TableControls
                search={search}
                month={month}
                months={months}
                onSearchChange={handleSearchChange}
                onMonthChange={handleMonthChange}
                totalRows={data.rows.length}
                filteredRows={filtered.length}
              />
              <SalesTable rows={paginated} columns={data.columns} />
              <TablePaginator
                page={page}
                totalRows={filtered.length}
                pageSize={PAGE_SIZE}
                onChange={setPage}
              />
            </section>
          </>
        )}

        {/* Empty state if no data and no error */}
        {!data && !error && !isLoading && (
          <div className="text-center py-24 text-gray-400">
            <div className="text-5xl mb-4">📋</div>
            <p className="text-lg font-medium">ไม่พบข้อมูล</p>
            <p className="text-sm mt-1">Google Sheet อาจว่างเปล่า หรือยังไม่มีข้อมูล</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-8">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-xs text-gray-400">
          Dashboard ยอดขายปี 2569 • ดึงข้อมูลจาก Google Sheet ทุก 30 วินาที
        </div>
      </footer>
    </div>
  );
}
