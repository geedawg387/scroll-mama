import type { RowLimitMode, TableResult } from "../types/tableResult";

const COLUMNS = ["id", "customer", "status", "amount", "updated_at"];

const table1: unknown[][] = [
  [1, "Acme Corp", "ACTIVE", 1200.5, "2025-01-10"],
  [2, "Beta LLC", "ACTIVE", 450.0, "2025-01-11"],
  [3, "Gamma Inc", "PENDING", 89.99, "2025-01-12"],
  [4, "Delta Co", "ACTIVE", 2100.0, "2025-01-13"],
  [5, "Epsilon Ltd", "CANCELLED", 0.0, "2025-01-14"],
  [6, "Zeta Partners", "ACTIVE", 775.25, "2025-01-15"],
  [7, "Eta Systems", "PENDING", 320.0, "2025-01-16"],
  [8, "Theta Group", "ACTIVE", 1500.0, "2025-01-17"],
  [9, "Iota LLC", "ACTIVE", 99.0, "2025-01-18"],
  [10, "Kappa Inc", "PENDING", 440.5, "2025-01-19"],
  [11, "Lambda Co", "ACTIVE", 880.0, "2025-01-20"],
  [12, "Mu Corp", "CANCELLED", 0.0, "2025-01-21"],
  [13, "Nu Ltd", "ACTIVE", 125.75, "2025-01-22"],
  [14, "Xi Partners", "PENDING", 600.0, "2025-01-23"],
  [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
];

function syntheticRows(fromId: number, toId: number): unknown[][] {
  const rows: unknown[][] = [];
  for (let id = fromId; id <= toId; id++) {
    rows.push([
      id,
      `Synthetic ${id}`,
      "ACTIVE",
      id * 10,
      `2025-02-${String((id % 28) + 1).padStart(2, "0")}`,
    ]);
  }
  return rows;
}

const prodRows = [...table1, ...syntheticRows(16, 1200)];

const table2: unknown[][] = [
  [1, "Acme Corp", "ACTIVE", 1200.5, "2025-01-10"],
  [2, "Beta LLC", "ACTIVE", 450.0, "2025-01-11"],
  [3, "Gamma Inc", "PENDING", 89.99, "2025-01-12"],
  [4, "Delta Co", "ACTIVE", 2100.0, "2025-01-13"],
  [5, "Epsilon Ltd", "CANCELLED", 0.0, "2025-01-14"],
  [6, "Zeta Partners", "ACTIVE", 775.25, "2025-01-15"],
  [7, "Eta Systems", "PENDING", 320.0, "2025-01-16"],
  [8, "Theta Group", "ACTIVE", 1500.0, "2025-01-17"],
  [9, "Iota LLC", "ACTIVE", 99.0, "2025-01-18"],
  [10, "Kappa Inc", "PENDING", 440.5, "2025-01-19"],
  [11, "Lambda Co", "ACTIVE", 880.0, "2025-01-20"],
  [12, "Mu Corp", "CANCELLED", 0.0, "2025-01-21"],
  [13, "Nu Ltd", "ACTIVE", 125.75, "2025-01-22"],
  [14, "Xi Partners", "PENDING", 600.0, "2025-01-23"],
  [16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"],
];

const table3: unknown[][] = [
  [1, "Acme Corp", "ACTIVE", 1200.5, "2025-01-10"],
  [2, "Beta LLC", "ACTIVE", 450.0, "2025-01-11"],
  [4, "Delta Co", "ACTIVE", 2100.0, "2025-01-13"],
  [6, "Zeta Partners", "ACTIVE", 775.25, "2025-01-15"],
  [8, "Theta Group", "ACTIVE", 1500.0, "2025-01-17"],
  [9, "Iota LLC", "ACTIVE", 99.0, "2025-01-18"],
  [11, "Lambda Co", "ACTIVE", 880.0, "2025-01-20"],
  [13, "Nu Ltd", "ACTIVE", 125.75, "2025-01-22"],
  [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
  [20, "ShardA Only", "ACTIVE", 200.0, "2025-02-01"],
];

const table4: unknown[][] = [
  [1, "Acme Corp", "ACTIVE", 1200.5],
  [2, "Beta LLC", "ACTIVE", 450.0],
  [3, "Gamma Inc", "PENDING", 89.99],
  [5, "Epsilon Ltd", "CANCELLED", 0.0],
  [7, "Eta Systems", "PENDING", 320.0],
  [10, "Kappa Inc", "PENDING", 440.5],
  [12, "Mu Corp", "CANCELLED", 0.0],
  [14, "Xi Partners", "PENDING", 600.0],
  [21, "ShardB Only", "PENDING", 15.0],
];

const table4Columns = ["id", "customer", "status", "amount"];

const table5: unknown[][] = [
  [1, "Acme Corp", "ACTIVE", 1200.5, "2025-01-10"],
  [2, "Beta LLC", "ACTIVE", 450.0, "2025-01-11"],
  [3, "Gamma Inc", "PENDING", 89.99, "2025-01-12"],
  [4, "Delta Co", "ACTIVE", 2100.0, "2025-01-13"],
  [5, "Epsilon Ltd", "CANCELLED", 0.0, "2025-01-14"],
  [6, "Zeta Partners", "ACTIVE", 775.25, "2025-01-15"],
  [7, "Eta Systems", "PENDING", 320.0, "2025-01-16"],
  [8, "Theta Group", "ACTIVE", 1500.0, "2025-01-17"],
  [9, "Iota LLC", "ACTIVE", 99.0, "2025-01-18"],
  [10, "Kappa Inc", "PENDING", 440.5, "2025-01-19"],
  [11, "Lambda Co", "ACTIVE", 880.0, "2025-01-20"],
  [12, "Mu Corp", "CANCELLED", 0.0, "2025-01-21"],
  [13, "Nu Ltd", "ACTIVE", 125.75, "2025-01-22"],
  [14, "Xi Partners", "PENDING", 600.0, "2025-01-23"],
  [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
  [99, "Migrated Row", "ACTIVE", 1.0, "2025-03-01"],
];

function makeTable(
  slot: number,
  label: string,
  columns: string[],
  rows: unknown[][]
): TableResult {
  return {
    slot,
    label,
    columns,
    rows,
    totalRowCount: rows.length,
    truncated: false,
  };
}

export const MOCK_TABLES: TableResult[] = [
  makeTable(0, "Prod (main)", COLUMNS, prodRows),
  makeTable(1, "Staging", COLUMNS, table2),
  makeTable(2, "Shard A", COLUMNS, table3),
  makeTable(3, "Shard B", table4Columns, table4),
  makeTable(4, "Post-migration", COLUMNS, table5),
];

export function applyRowLimit(
  tables: TableResult[],
  limit: RowLimitMode
): TableResult[] {
  if (limit === 0) {
    return tables.map((t) => ({
      ...t,
      totalRowCount: t.rows.length,
      truncated: false,
    }));
  }

  return tables.map((t) => {
    const total = t.rows.length;
    const truncated = total > limit;
    const rows = truncated ? t.rows.slice(0, limit) : t.rows;
    return {
      ...t,
      rows,
      totalRowCount: total,
      truncated,
    };
  });
}

export function getMockTables(limit: RowLimitMode = 1000): TableResult[] {
  return applyRowLimit(
    MOCK_TABLES.map((t) => ({ ...t, rows: [...t.rows] })),
    limit
  );
}
