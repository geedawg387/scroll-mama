import type { TableResult } from "../types/tableResult";

const DESTRUCTIVE_PATTERN =
  /\b(DROP|DELETE|INSERT|UPDATE|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i;

export function validateSelectOnly(sql: string): void {
  const trimmed = sql.trim();
  if (!trimmed) {
    throw new Error("SQL cannot be empty.");
  }
  if (!/^\s*SELECT\b/i.test(trimmed)) {
    throw new Error("Only SELECT statements are allowed.");
  }
  if (DESTRUCTIVE_PATTERN.test(trimmed)) {
    throw new Error("Destructive SQL statements are not allowed.");
  }
}

interface ParsedWhere {
  column: string;
  value: string;
}

interface ParsedOrder {
  column: string;
  direction: "asc" | "desc";
}

function parseWhere(sql: string): ParsedWhere | null {
  const match = sql.match(
    /\bWHERE\s+([a-zA-Z_][\w]*)\s*=\s*'([^']*)'/i
  );
  if (!match) {
    return null;
  }
  return { column: match[1].toLowerCase(), value: match[2] };
}

function parseOrderBy(sql: string): ParsedOrder | null {
  const match = sql.match(
    /\bORDER\s+BY\s+([a-zA-Z_][\w]*)(?:\s+(ASC|DESC))?/i
  );
  if (!match) {
    return null;
  }
  return {
    column: match[1].toLowerCase(),
    direction: (match[2]?.toLowerCase() as "asc" | "desc") ?? "asc",
  };
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) {
    return 0;
  }
  if (a === null || a === undefined) {
    return -1;
  }
  if (b === null || b === undefined) {
    return 1;
  }
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

function filterAndSortTable(
  table: TableResult,
  where: ParsedWhere | null,
  order: ParsedOrder | null
): TableResult {
  let rows = table.rows.map((row) => [...row]);

  if (where) {
    const colIndex = table.columns.indexOf(where.column);
    if (colIndex < 0) {
      rows = [];
    } else {
      rows = rows.filter((row) => String(row[colIndex]) === where.value);
    }
  }

  if (order) {
    const colIndex = table.columns.indexOf(order.column);
    if (colIndex >= 0) {
      rows.sort((a, b) => {
        const cmp = compareValues(a[colIndex], b[colIndex]);
        return order.direction === "desc" ? -cmp : cmp;
      });
    }
  }

  return {
    ...table,
    rows,
    totalRowCount: rows.length,
    truncated: false,
  };
}

export function executeMockSql(
  sql: string,
  tables: TableResult[]
): TableResult[] {
  validateSelectOnly(sql);
  const where = parseWhere(sql);
  const order = parseOrderBy(sql);

  return tables.map((table) =>
    filterAndSortTable(
      { ...table, rows: table.rows.map((row) => [...row]) },
      where,
      order
    )
  );
}
