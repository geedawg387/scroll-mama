/**
 * Regenerates fixtures/table1..5/orders.csv from mockScenario.ts
 *
 * Profile → fixture mapping:
 *   prod           → fixtures/table1/orders.csv
 *   staging        → fixtures/table2/orders.csv
 *   shard_a        → fixtures/table3/orders.csv
 *   shard_b        → fixtures/table4/orders.csv
 *   post_migration → fixtures/table5/orders.csv
 *
 * Run from repo root:
 *   npx tsx scripts/generate_fixtures.ts
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SourceProfileId } from "../web/src/types/source.ts";
import {
  ALL_PROFILE_IDS,
  buildProfileRows,
  getProfileColumns,
} from "../web/src/data/mockScenario.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..");

const PROFILE_TO_TABLE: Record<SourceProfileId, string> = {
  prod: "fixtures/table1/orders.csv",
  staging: "fixtures/table2/orders.csv",
  shard_a: "fixtures/table3/orders.csv",
  shard_b: "fixtures/table4/orders.csv",
  post_migration: "fixtures/table5/orders.csv",
};

function escapeCsv(value: unknown): string {
  const s = String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function rowsToCsv(profileId: SourceProfileId): string {
  const columns = getProfileColumns(profileId);
  const rows = buildProfileRows(profileId);
  const lines = [columns.join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsv).join(","));
  }
  return lines.join("\n") + "\n";
}

for (const profileId of ALL_PROFILE_IDS) {
  const relPath = PROFILE_TO_TABLE[profileId];
  const absPath = join(repoRoot, relPath);
  mkdirSync(dirname(absPath), { recursive: true });
  writeFileSync(absPath, rowsToCsv(profileId), "utf8");
  console.log(`Wrote ${relPath}`);
}

console.log("Done.");
