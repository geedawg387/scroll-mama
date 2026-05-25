import { describe, expect, it } from "vitest";
import {
  getEffectiveColumns,
  getEffectiveRowCount,
  isPaddingColumn,
  isPaddingRow,
  shouldSyncScroll,
} from "./scrollSync";

describe("shouldSyncScroll", () => {
  it("returns lock state", () => {
    expect(shouldSyncScroll(true)).toBe(true);
    expect(shouldSyncScroll(false)).toBe(false);
  });
});

describe("getEffectiveRowCount", () => {
  it("uses main count when locked", () => {
    expect(getEffectiveRowCount(1200, 15, true)).toBe(1200);
  });

  it("uses pane count when unlocked", () => {
    expect(getEffectiveRowCount(1200, 15, false)).toBe(15);
  });
});

describe("getEffectiveColumns", () => {
  it("pads to main columns when locked", () => {
    const main = ["id", "customer", "status", "amount", "updated_at"];
    const pane = ["id", "customer", "status", "amount"];
    expect(getEffectiveColumns(main, pane, true)).toEqual(main);
  });

  it("uses pane columns when unlocked", () => {
    const main = ["id", "a", "b"];
    const pane = ["id", "a"];
    expect(getEffectiveColumns(main, pane, false)).toEqual(pane);
  });
});

describe("padding helpers", () => {
  it("detects padding rows when locked", () => {
    expect(isPaddingRow(13, 14, true)).toBe(false);
    expect(isPaddingRow(14, 14, true)).toBe(true);
    expect(isPaddingRow(14, 14, false)).toBe(false);
  });

  it("detects padding columns when locked", () => {
    expect(isPaddingColumn(3, 4, true)).toBe(false);
    expect(isPaddingColumn(4, 4, true)).toBe(true);
    expect(isPaddingColumn(4, 3, true)).toBe(true);
  });
});
