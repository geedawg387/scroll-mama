import { describe, expect, it } from "vitest";
import { alignFollowerRowsToMain } from "./rowAlign";

const cols = ["id", "customer", "status", "amount", "updated_at"];

describe("alignFollowerRowsToMain", () => {
  it("inserts a blank row in the middle when follower omits an id", () => {
    const main = [
      [14, "Xi", "PENDING", 600, "2025-01-23"],
      [15, "Omicron Inc", "ACTIVE", 3300, "2025-01-24"],
      [16, "Synthetic 16", "ACTIVE", 160, "2025-02-17"],
    ];
    const staging = [
      [14, "Xi", "PENDING", 600, "2025-01-23"],
      [16, "Pi NewCo", "ACTIVE", 50, "2025-01-25"],
    ];
    const { rows, missingIndices } = alignFollowerRowsToMain(
      main,
      cols,
      staging,
      cols
    );
    expect(rows).toHaveLength(3);
    expect(missingIndices).toEqual(new Set([1]));
    expect(rows[1][0]).toBe(15);
    expect(rows[1][1]).toBeNull();
    expect(rows[0]).toEqual(staging[0]);
    expect(rows[2]).toEqual(staging[1]);
  });

  it("returns follower rows unchanged in order when all ids match", () => {
    const row = [1, "Acme", "ACTIVE", 1, "2025-01-10"];
    const main = [row];
    const { rows, missingIndices } = alignFollowerRowsToMain(
      main,
      cols,
      [row],
      cols
    );
    expect(rows).toEqual([row]);
    expect(missingIndices.size).toBe(0);
  });
});
