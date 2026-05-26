import { describe, expect, it } from "vitest";
import { executeMockSql, validateSelectOnly } from "./mockExecutor";
import { MOCK_TABLES } from "./mockResults";

describe("validateSelectOnly", () => {
  it("rejects empty SQL", () => {
    expect(() => validateSelectOnly("")).toThrow(/empty/i);
  });

  it("rejects non-SELECT statements", () => {
    expect(() => validateSelectOnly("DELETE FROM t")).toThrow(/SELECT/i);
  });

  it("rejects destructive keywords inside SELECT", () => {
    expect(() =>
      validateSelectOnly("SELECT * FROM t; DROP TABLE t")
    ).toThrow(/Destructive/i);
  });
});

describe("executeMockSql", () => {
  it("filters rows by WHERE status", () => {
    const results = executeMockSql(
      "SELECT * FROM t WHERE status = 'ACTIVE' ORDER BY id",
      MOCK_TABLES.map((t) => ({ ...t, rows: [...t.rows] }))
    );
    const staging = results[1];
    expect(staging.rows.every((row) => row[2] === "ACTIVE")).toBe(true);
    expect(staging.rows.length).toBeLessThan(MOCK_TABLES[1].rows.length);
  });

  it("returns all rows when no WHERE clause", () => {
    const results = executeMockSql(
      "SELECT * FROM t ORDER BY id",
      MOCK_TABLES.map((t) => ({ ...t, rows: [...t.rows] }))
    );
    expect(results[1].rows.length).toBe(MOCK_TABLES[1].rows.length);
  });
});
