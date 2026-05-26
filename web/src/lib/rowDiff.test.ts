import { describe, expect, it } from "vitest";
import { buildDiffCellsBySlot, cellValuesEqual } from "./rowDiff";
import type { TableResult } from "../types/tableResult";

function table(
  slot: number,
  rows: unknown[][],
  columns = ["id", "customer", "status", "amount", "updated_at"]
): TableResult {
  return {
    slot,
    label: `slot${slot}`,
    columns,
    rows,
    totalRowCount: rows.length,
    truncated: false,
  };
}

describe("cellValuesEqual", () => {
  it("treats equal numbers as equal", () => {
    expect(cellValuesEqual(10, 10)).toBe(true);
  });

  it("treats different values as unequal", () => {
    expect(cellValuesEqual("ACTIVE", "PENDING")).toBe(false);
  });
});

describe("buildDiffCellsBySlot", () => {
  it("marks differing amount cells for same id", () => {
    const tables = [
      table(0, [[250, "Synthetic 250", "ACTIVE", 2500, "2025-02-20"]]),
      table(1, [[250, "Synthetic 250", "ACTIVE", 2500.01, "2025-02-20"]]),
    ];
    const diffs = buildDiffCellsBySlot(tables);
    expect(diffs.get(0)).toBeUndefined();
    expect(diffs.get(1)?.get(0)?.has("amount")).toBe(true);
  });

  it("marks follower-only row cells as diff", () => {
    const tables = [
      table(0, [[1, "A", "ACTIVE", 1, "2025-01-01"]]),
      table(1, [
        [1, "A", "ACTIVE", 1, "2025-01-01"],
        [825, "Staging Only", "ACTIVE", 100, "2025-03-01"],
      ]),
    ];
    const diffs = buildDiffCellsBySlot(tables);
    expect(diffs.get(1)?.get(1)?.has("id")).toBe(true);
    expect(diffs.get(1)?.get(1)?.has("customer")).toBe(true);
  });

  it("does not mark matching rows", () => {
    const row = [1, "A", "ACTIVE", 1, "2025-01-01"];
    const tables = [table(0, [row]), table(1, [row])];
    const diffs = buildDiffCellsBySlot(tables);
    expect(diffs.size).toBe(0);
  });

  it("marks missing follower row at main row index", () => {
    const tables = [
      table(0, [
        [14, "Xi", "ACTIVE", 1, "2025-01-01"],
        [15, "Omicron", "ACTIVE", 2, "2025-01-02"],
      ]),
      table(1, [[14, "Xi", "ACTIVE", 1, "2025-01-01"]]),
    ];
    const diffs = buildDiffCellsBySlot(tables);
    const missingRow = diffs.get(1)?.get(1);
    expect(missingRow?.has("id")).toBe(true);
    expect(missingRow?.has("customer")).toBe(true);
    expect(missingRow?.has("status")).toBe(true);
    expect(missingRow?.has("amount")).toBe(true);
    expect(missingRow?.has("updated_at")).toBe(true);
  });

  it("highlights missing column on main and follower for every row", () => {
    const fullCols = ["id", "customer", "status", "amount", "updated_at"];
    const shortCols = ["id", "customer", "status", "amount"];
    const row = [1, "Acme", "ACTIVE", 99, "2025-01-10"];
    const shortRow = [1, "Acme", "ACTIVE", 99];
    const tables = [
      table(0, [row], fullCols),
      table(1, [shortRow], shortCols),
    ];
    const diffs = buildDiffCellsBySlot(tables);
    expect(diffs.get(0)).toBeUndefined();
    expect(diffs.get(1)?.get(0)?.has("updated_at")).toBe(true);
  });

  it("highlights added column on follower for every row", () => {
    const mainCols = ["id", "customer", "status", "amount"];
    const extendedCols = ["id", "customer", "status", "amount", "region"];
    const tables = [
      table(0, [[1, "Acme", "ACTIVE", 99]], mainCols),
      table(1, [[1, "Acme", "ACTIVE", 99, "US-WEST"]], extendedCols),
    ];
    const diffs = buildDiffCellsBySlot(tables);
    expect(diffs.get(1)?.get(0)?.has("region")).toBe(true);
    expect(diffs.get(0)?.get(0)?.has("region")).toBeUndefined();
  });
});
