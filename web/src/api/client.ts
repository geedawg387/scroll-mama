import type { QueryMeta } from "../types/query";
import type { RowLimitMode, TableResult } from "../types/tableResult";

export type { QueryMeta };

export interface ExecuteResponse {
  tables: TableResult[];
}

export async function fetchHealth(): Promise<{ status: string; version?: string }> {
  const res = await fetch("/api/health");
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return res.json();
}

export async function fetchQueries(): Promise<QueryMeta[]> {
  const res = await fetch("/api/queries");
  if (!res.ok) {
    throw new Error(`Failed to load queries (${res.status})`);
  }
  const data = await res.json();
  return data.queries ?? [];
}

export async function executeQuery(
  queryId: string,
  rowLimit: RowLimitMode
): Promise<TableResult[]> {
  const res = await fetch("/api/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ queryId, rowLimit }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Execute failed (${res.status})`);
  }
  const data: ExecuteResponse = await res.json();
  return data.tables ?? [];
}
