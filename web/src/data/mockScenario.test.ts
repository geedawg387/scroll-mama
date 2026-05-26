import { describe, expect, it } from "vitest";
import { buildDiffCellsBySlot } from "../lib/rowDiff";
import {
  buildProfileRows,
  getProfileColumns,
  SCENARIO_INDEX,
  TOTAL_ROW_COUNT,
} from "./mockScenario";
import type { TableResult } from "../types/tableResult";

function rowIds(rows: unknown[][]): number[] {
  return rows.map((r) => r[0] as number);
}

function findRow(rows: unknown[][], id: number): unknown[] | undefined {
  return rows.find((r) => r[0] === id);
}

describe("mockScenario", () => {
  it("exports a non-empty scenario index", () => {
    expect(SCENARIO_INDEX.length).toBeGreaterThan(5);
  });

  it("prod has 1200 rows excluding staging-only block", () => {
    const prod = buildProfileRows("prod");
    expect(prod.length).toBe(TOTAL_ROW_COUNT - 51);
    expect(rowIds(prod)).not.toContain(800);
    expect(rowIds(prod)).toContain(900);
  });

  it("staging omits id 15 and includes id 16 Pi NewCo", () => {
    const staging = buildProfileRows("staging");
    expect(findRow(staging, 15)).toBeUndefined();
    expect(findRow(staging, 16)).toEqual([
      16,
      "Pi NewCo",
      "ACTIVE",
      50.0,
      "2025-01-25",
    ]);
  });

  it("staging drops every 10th id in 100-199", () => {
    const staging = buildProfileRows("staging");
    const ids = rowIds(staging);
    for (let id = 100; id <= 199; id += 10) {
      expect(ids).not.toContain(id);
    }
    expect(ids).toContain(101);
  });

  it("staging has follower-only ids 800-850", () => {
    const staging = buildProfileRows("staging");
    const prod = buildProfileRows("prod");
    expect(findRow(staging, 825)).toBeDefined();
    expect(findRow(prod, 825)).toBeUndefined();
  });

  it("prod has main-only ids 900-950 absent in staging", () => {
    const prod = buildProfileRows("prod");
    const staging = buildProfileRows("staging");
    expect(findRow(prod, 920)).toBeDefined();
    expect(findRow(staging, 920)).toBeUndefined();
  });

  it("shard_a drifts amount on ids 200-299", () => {
    const prod = buildProfileRows("prod");
    const shardA = buildProfileRows("shard_a");
    const prod250 = findRow(prod, 250)!;
    const shard250 = findRow(shardA, 250)!;
    expect(shard250[3]).toBe((prod250[3] as number) + 0.01);
  });

  it("shard_a has spelling drift at id 750", () => {
    const shardA = buildProfileRows("shard_a");
    expect(findRow(shardA, 750)?.[1]).toBe("Acme Corp.");
  });

  it("shard_b uses 4 columns only", () => {
    expect(getProfileColumns("shard_b")).toEqual([
      "id",
      "customer",
      "status",
      "amount",
    ]);
    const rows = buildProfileRows("shard_b");
    expect(rows[0]).toHaveLength(4);
  });

  it("shard_b flips even ids to PENDING in 400-499", () => {
    const shardB = buildProfileRows("shard_b");
    expect(findRow(shardB, 400)?.[2]).toBe("PENDING");
    expect(findRow(shardB, 401)?.[2]).toBe("ACTIVE");
  });

  it("post_migration includes Migrated Row at id 99", () => {
    const post = buildProfileRows("post_migration");
    expect(findRow(post, 99)).toEqual([
      99,
      "Migrated Row",
      "ACTIVE",
      1.0,
      "2025-03-01",
    ]);
  });

  describe("comparison QA scenarios", () => {
    it("amount differs between prod and shard_a", () => {
      const prod = buildProfileRows("prod");
      const shardA = buildProfileRows("shard_a");
      const prod250 = findRow(prod, 250)!;
      const shard250 = findRow(shardA, 250)!;
      expect(shard250[3]).toBe((prod250[3] as number) + 0.01);
      expect(shard250[3]).not.toBe(prod250[3]);
    });

    it("status differs between prod and shard_b", () => {
      const prod = buildProfileRows("prod");
      const shardB = buildProfileRows("shard_b");
      expect(findRow(prod, 400)?.[2]).toBe("ACTIVE");
      expect(findRow(shardB, 400)?.[2]).toBe("PENDING");
    });

    it("date differs between prod and shard_a", () => {
      const prod = buildProfileRows("prod");
      const shardA = buildProfileRows("shard_a");
      const prod550 = findRow(prod, 550)!;
      const shard550 = findRow(shardA, 550)!;
      expect(shard550[4]).not.toBe(prod550[4]);
    });

    it("row missing in staging but present in prod", () => {
      const prod = buildProfileRows("prod");
      const staging = buildProfileRows("staging");
      expect(findRow(prod, 15)).toBeDefined();
      expect(findRow(staging, 15)).toBeUndefined();
    });

    it("row added in staging but absent in prod", () => {
      const prod = buildProfileRows("prod");
      const staging = buildProfileRows("staging");
      expect(findRow(staging, 825)).toBeDefined();
      expect(findRow(prod, 825)).toBeUndefined();
    });

    it("missing column is highlighted on prod and shard_b", () => {
      const prodCols = getProfileColumns("prod");
      const shardBCols = getProfileColumns("shard_b");
      expect(shardBCols).not.toContain("updated_at");
      const prodRows = buildProfileRows("prod").slice(0, 5);
      const shardBRows = buildProfileRows("shard_b").slice(0, 5);
      const tables: TableResult[] = [
        {
          slot: 0,
          label: "Prod",
          columns: prodCols,
          rows: prodRows,
          totalRowCount: prodRows.length,
          truncated: false,
        },
        {
          slot: 1,
          label: "Shard B",
          columns: shardBCols,
          rows: shardBRows,
          totalRowCount: shardBRows.length,
          truncated: false,
        },
      ];
      const diffs = buildDiffCellsBySlot(tables);
      expect(diffs.get(0)).toBeUndefined();
      for (let i = 0; i < prodRows.length; i++) {
        expect(diffs.get(1)?.get(i)?.has("updated_at")).toBe(true);
      }
    });
  });
});
