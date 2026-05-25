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
  it("returns empty when no selection", () => {
    expect(
      buildHighlightsBySlot([[1]], [{ slot: 1, rows: [[1]] }], null).size
    ).toBe(0);
  });

  it("highlights exact match in followers only", () => {
    const main = [
      [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
      [16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"],
    ];
    const staging = [
      [15, "Omicron Inc", "ACTIVE", 3300.0, "2025-01-24"],
      [16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"],
    ];
    const highlights = buildHighlightsBySlot(
      main,
      [{ slot: 1, rows: staging }],
      0
    );
    expect(highlights.get(1)).toEqual(new Set([0]));

    const noMatch = buildHighlightsBySlot(
      main,
      [{ slot: 1, rows: [[16, "Pi NewCo", "ACTIVE", 50.0, "2025-01-25"]] }],
      0
    );
    expect(noMatch.get(1)).toBeUndefined();
  });
});
