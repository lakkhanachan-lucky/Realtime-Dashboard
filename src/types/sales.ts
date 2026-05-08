// Raw gviz API shapes
export interface GvizCell {
  v: unknown;
  f?: string;
}
export interface GvizRow {
  c: (GvizCell | null)[];
}
export interface GvizCol {
  label: string;
  type: string;
}
export interface GvizTable {
  cols: GvizCol[];
  rows: GvizRow[];
}
export interface GvizResponse {
  version: string;
  reqId: string;
  status: string;
  sig?: string;
  errors?: Array<{ reason: string; message: string; detailed_message?: string }>;
  table: GvizTable;
}

// Normalized domain record — all fields may be absent depending on sheet columns
export interface SalesRecord {
  id: string;
  date: Date | null;
  customer: string;
  product: string;
  quantity: number;
  unitPrice: number;
  total: number;
  salesperson: string;
  status: string;
  raw: Record<string, unknown>;
}

// Parsed sheet output
export interface ParsedSheet {
  columns: string[];
  columnTypes: Record<string, string>;
  rows: SalesRecord[];
  fetchedAt: Date;
}

// KPI aggregation
export interface KpiMetrics {
  totalSales: number;
  totalOrders: number;
  avgOrderValue: number;
  topCustomer: string;
  topCustomerTotal: number;
}

// Chart data shapes
export interface MonthlyChartPoint {
  month: string;
  monthKey: string;
  sales: number;
  orders: number;
}

export interface CustomerChartPoint {
  customer: string;
  sales: number;
  orders: number;
}

// Filter state
export interface FilterState {
  search: string;
  month: string;
  page: number;
  pageSize: number;
}
