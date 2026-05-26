import { useMemo } from "react";
import { useScrollLock } from "../context/ScrollLockContext";
import { buildHighlightsBySlot } from "../lib/rowMatch";
import type { TableResult } from "../types/tableResult";

export function useRowMatching(
  tables: TableResult[],
  selectedMainIndex: number | null
): Map<number, Set<number>> {
  const { lockEnabled } = useScrollLock();

  return useMemo(() => {
    const main = tables.find((t) => t.slot === 0);
    if (!main) {
      return new Map();
    }
    const followers = tables
      .filter((t) => t.slot !== 0)
      .map((t) => ({
        slot: t.slot,
        rows: t.rows,
        columns: t.columns,
      }));
    return buildHighlightsBySlot(
      main.rows,
      main.columns,
      followers,
      selectedMainIndex,
      lockEnabled
    );
  }, [tables, selectedMainIndex, lockEnabled]);
}
