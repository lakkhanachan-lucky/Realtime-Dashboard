import type { GvizResponse, ParsedSheet, SalesRecord } from '@/types/sales';

const SHEET_ID = '1QWfJKOLL94rz_XQJjfC4wHdrhyuxkakno9pR-i_HqmE';
const SHEET_TAB = 'Sheet1';

export const GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(SHEET_TAB)}`;

// Column label aliases — maps common Thai/English headers to normalized field names
const FIELD_MAP: Record<string, keyof SalesRecord> = {
  'วันที่': 'date',
  'date': 'date',
  'ชื่อลูกค้า': 'customer',
  'ลูกค้า': 'customer',
  'customer': 'customer',
  'สินค้า': 'product',
  'product': 'product',
  'จำนวน': 'quantity',
  'quantity': 'quantity',
  'ราคาต่อหน่วย': 'unitPrice',
  'ราคา': 'unitPrice',
  'unit price': 'unitPrice',
  'ยอดขาย': 'total',
  'ยอดรวม': 'total',
  'total': 'total',
  'amount': 'total',
  'พนักงานขาย': 'salesperson',
  'salesperson': 'salesperson',
  'สถานะ': 'status',
  'status': 'status',
};

function parseGvizDate(v: unknown): Date | null {
  if (typeof v !== 'string') return null;
  const match = v.match(/Date\((\d+),(\d+),(\d+)\)/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]), Number(match[3]));
}

function toNumber(v: unknown): number {
  if (v === null || v === undefined) return 0;
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

function toString(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v);
}

export async function fetchAndParseGviz(): Promise<ParsedSheet> {
  const response = await fetch(GVIZ_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ไม่สามารถดึงข้อมูลจาก Google Sheet ได้`);
  }

  const raw = await response.text();
  // Strip the /*O_o*/ wrapper and google.visualization.Query.setResponse(...);
  const jsonStr = raw.substring(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  const gviz: GvizResponse = JSON.parse(jsonStr);

  if (gviz.status === 'error') {
    const msg = gviz.errors?.[0]?.message ?? 'ข้อผิดพลาดไม่ทราบสาเหตุ';
    throw new Error(`Google Sheet Error: ${msg}`);
  }

  const table = gviz.table;
  if (!table || !table.cols) {
    throw new Error('ไม่พบข้อมูลใน Google Sheet');
  }

  // Build column index and type maps
  const columns: string[] = [];
  const columnTypes: Record<string, string> = {};
  const colIndex: Record<string, number> = {};
  const fieldMapping: Partial<Record<keyof SalesRecord, number>> = {};

  table.cols.forEach((col, i) => {
    const label = (col.label ?? '').trim();
    if (!label) return; // skip blank header columns
    columns.push(label);
    columnTypes[label] = col.type;
    colIndex[label] = i;

    const normalized = label.toLowerCase();
    const fieldName = FIELD_MAP[label] ?? FIELD_MAP[normalized];
    if (fieldName && !(fieldName in fieldMapping)) {
      fieldMapping[fieldName] = i;
    }
  });

  const rawRows = table.rows ?? [];

  // Filter out completely blank rows
  const rows: SalesRecord[] = rawRows
    .filter(row => row.c && row.c.some(cell => cell?.v != null))
    .map((row, rowIndex) => {
      const getV = (idx: number | undefined) =>
        idx !== undefined ? (row.c?.[idx]?.v ?? null) : null;

      const raw: Record<string, unknown> = {};
      columns.forEach(label => {
        const idx = colIndex[label];
        raw[label] = row.c?.[idx]?.v ?? null;
      });

      const dateVal = getV(fieldMapping.date);
      const date = parseGvizDate(dateVal) ?? (dateVal instanceof Date ? dateVal : null);

      return {
        id: String(rowIndex),
        date,
        customer: toString(getV(fieldMapping.customer)),
        product: toString(getV(fieldMapping.product)),
        quantity: toNumber(getV(fieldMapping.quantity)),
        unitPrice: toNumber(getV(fieldMapping.unitPrice)),
        total: toNumber(getV(fieldMapping.total)),
        salesperson: toString(getV(fieldMapping.salesperson)),
        status: toString(getV(fieldMapping.status)),
        raw,
      };
    });

  return { columns, columnTypes, rows, fetchedAt: new Date() };
}
