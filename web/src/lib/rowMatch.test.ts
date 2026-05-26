import { describe, expect, it } from "vitest";
import {
  buildHighlightsBySlot,
  buildMatchMap,
  findMatchingRowIndices,
  rowKey,
} from "./rowMatch";

describe("rowKey", () => {
  it("serializes rows for exact match", () => {
    expect(rowKey([1, "Acme", "ACTIVE"])).toBe(rowKey([1, "Acme", "ACTIVE"]));
    expect(rowKey([1, "Acme", "ACTIVE"])).not.toBe(rowKey([2, "Beta", "ACTIVE"]));
  });
});

describe("findMatchingRowIndices", () => {
  it("finds exact matches only", () => {
    const rows = [
      [1, "A"],
      [2, "B"],
      [1, "A"],
    ];
    expect(findMatchingRowIndices(rows, rowKey([1, "A"]))).toEqual([0, 2]);
    expect(findMatchingRowIndices(rows, rowKey([3, "C"]))).toEqual([]);
  });
});

describe("buildMatchMap", () => {
  it("maps main indices to follower matches", () => {
    const main = [[1, "x"], [2, "y"]];
    const follower = [[2, "y"], [1, "x"]];
    const map = buildMatchMap(main, follower);
    expect(map.get(0)).toEqual([1]);
    expect(map.get(1)).toEqual([0]);
  });
});

describe("buildHighlightsBySlot", () => {
  const columns = ["id", "customer", "status", "amount", "updated_at"];

  it("returns empty when no selection", () => {
    expect(
      buildHighlightsBySlot(
        [[1]],
        columns,
        [{ slot: 1, rows: [[1]], columns }],
        null,
        false
      ).size
    ).toBe(0);
  });

  it("highlights follower rows with the same id when unlocked", () => {
    const main = [
      [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
      [16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"],
    ];
    const staging = [[16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"]];
    const highlights = buildHighlightsBySlot(
      main,
      columns,
      [{ slot: 1, rows: staging, columns }],
      1,
      false
    );
    expect(highlights.get(1)).toEqual(new Set([0]));
  });

  it("highlights the same row index in followers when lock scroll is on", () => {
    const main = [[15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"]];
    const highlights = buildHighlightsBySlot(
      main,
      columns,
      [{ slot: 1, rows: [], columns }],
      0,
      true
    );
    expect(highlights.get(1)).toEqual(new Set([0]));
  });

  it("highlights follower rows with the same id when amount differs", () => {
    const mainWith250 = [
      [250, "Synthetic 250", "ACTIVE", 2500, "2025-02-20"],
    ];
    const amountDrift = buildHighlightsBySlot(
      mainWith250,
      columns,
      [
        {
          slot: 2,
          rows: [[250, "Synthetic 250", "ACTIVE", 2500.01, "2025-02-20"]],
          columns,
        },
      ],
      0,
      false
    );
    expect(amountDrift.get(2)).toEqual(new Set([0]));
  });
});
