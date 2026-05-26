import type { QueryMeta } from "../types/query";

export const MOCK_QUERIES: QueryMeta[] = [
  {
    id: "orders_active",
    name: "Active Orders",
    sql: "SELECT * FROM t WHERE status = 'ACTIVE' ORDER BY id",
  },
  {
    id: "orders_all",
    name: "All Orders",
    sql: "SELECT * FROM t ORDER BY id",
  },
  {
    id: "orders_pending",
    name: "Pending Orders",
    sql: "SELECT * FROM t WHERE status = 'PENDING' ORDER BY id",
  },
];

export function getMockQueryById(id: string): QueryMeta | undefined {
  return MOCK_QUERIES.find((q) => q.id === id);
}
