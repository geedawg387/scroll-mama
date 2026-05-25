import { describe, expect, it } from "vitest";
import { applyRowLimit, MOCK_TABLES } from "./mockResults";

describe("applyRowLimit", () => {
  it("slices rows when limit is 1000 and data exceeds limit", () => {
    const prod = MOCK_TABLES[0];
    const limited = applyRowLimit([prod], 1000)[0];
    expect(limited.rows.length).toBe(1000);
    expect(limited.totalRowCount).toBe(prod.rows.length);
    expect(limited.truncated).toBe(true);
  });

  it("returns all rows when limit is 0", () => {
    const staging = MOCK_TABLES[1];
    const all = applyRowLimit([staging], 0)[0];
    expect(all.rows.length).toBe(staging.rows.length);
    expect(all.truncated).toBe(false);
  });
});
