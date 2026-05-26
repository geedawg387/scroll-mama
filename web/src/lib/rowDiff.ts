import type { TableResult } from "../types/tableResult";

/** rowIndex → column names that differ from main for the same id */
export type DiffCellsByRow = Map<number, Set<string>>;

export type DiffCellsBySlot = Map<number, DiffCellsByRow>;

export function getIdColumnIndex(columns: string[]): number {
  const named = columns.indexOf("id");
  return named >= 0 ? named : 0;
}

export function cellValuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) {
    return true;
  }
  if (a == null && b == null) {
    return true;
  }
  if (typeof a === "number" && typeof b === "number") {
    return a === b;
  }
  return String(a) === String(b);
}

function ensureDiffSet(
  slotMap: DiffCellsByRow,
  rowIndex: number
): Set<string> {
  let cols = slotMap.get(rowIndex);
  if (!cols) {
    cols = new Set();
    slotMap.set(rowIndex, cols);
  }
  return cols;
}

/**
 * Compares each pane to main (slot 0) by row id.
 * Marks individual cells where shared-column values differ.
 * Diff marks apply to followers only; main (slot 0) is never highlighted.
 */
export function buildDiffCellsBySlot(tables: TableResult[]): DiffCellsBySlot {
  const result: DiffCellsBySlot = new Map();
  const main = tables.find((t) => t.slot === 0);
  if (!main || main.rows.length === 0) {
    return result;
  }

  const mainIdIndex = getIdColumnIndex(main.columns);
  const mainById = new Map<unknown, { index: number; row: unknown[] }>();
  for (let i = 0; i < main.rows.length; i++) {
    const id = main.rows[i][mainIdIndex];
    mainById.set(id, { index: i, row: main.rows[i] });
  }

  const ensureSlot = (slot: number): DiffCellsByRow => {
    let slotMap = result.get(slot);
    if (!slotMap) {
      slotMap = new Map();
      result.set(slot, slotMap);
    }
    return slotMap;
  };

  const markDiff = (slot: number, rowIndex: number, colName: string) => {
    ensureDiffSet(ensureSlot(slot), rowIndex).add(colName);
  };

  const markColumnSchemaDiffs = (
    table: TableResult,
    mainOnlyCols: string[],
    followerOnlyCols: string[]
  ) => {
    for (let i = 0; i < main.rows.length; i++) {
      for (const colName of mainOnlyCols) {
        markDiff(table.slot, i, colName);
      }
      for (const colName of followerOnlyCols) {
        markDiff(table.slot, i, colName);
      }
    }
  };

  for (const table of tables) {
    if (table.slot === 0) {
      continue;
    }

    const followerIdIndex = getIdColumnIndex(table.columns);
    const followerById = new Map<unknown, number>();
    for (let i = 0; i < table.rows.length; i++) {
      followerById.set(table.rows[i][followerIdIndex], i);
    }

    const mainOnlyCols = main.columns.filter((c) => !table.columns.includes(c));
    const followerOnlyCols = table.columns.filter((c) => !main.columns.includes(c));
    markColumnSchemaDiffs(table, mainOnlyCols, followerOnlyCols);

    const sharedCols = main.columns.filter((c) => table.columns.includes(c));

    for (const [id, mainEntry] of mainById) {
      const followerIdx = followerById.get(id);
      if (followerIdx === undefined) {
        for (const colName of main.columns) {
          markDiff(table.slot, mainEntry.index, colName);
        }
        continue;
      }
      const followerRow = table.rows[followerIdx];
      for (const colName of sharedCols) {
        const mainCi = main.columns.indexOf(colName);
        const folCi = table.columns.indexOf(colName);
        if (
          !cellValuesEqual(mainEntry.row[mainCi], followerRow[folCi])
        ) {
          markDiff(table.slot, mainEntry.index, colName);
        }
      }
    }

    for (let i = 0; i < table.rows.length; i++) {
      const id = table.rows[i][followerIdIndex];
      if (!mainById.has(id)) {
        for (const colName of table.columns) {
          markDiff(table.slot, i, colName);
        }
      }
    }
  }

  return result;
}
