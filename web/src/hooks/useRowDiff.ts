import { useMemo } from "react";
import { buildDiffCellsBySlot, type DiffCellsBySlot } from "../lib/rowDiff";
import type { TableResult } from "../types/tableResult";

export function useRowDiff(tables: TableResult[]): DiffCellsBySlot {
  return useMemo(() => buildDiffCellsBySlot(tables), [tables]);
}
