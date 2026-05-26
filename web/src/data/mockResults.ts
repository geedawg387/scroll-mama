import type { SourceProfileId } from "../types/source";
import type { RowLimitMode, TableResult } from "../types/tableResult";
import {
  ALL_PROFILE_IDS,
  buildProfileRows,
  getProfileColumns,
  getProfileMeta,
} from "./mockScenario";

function makeTable(
  slot: number,
  label: string,
  columns: string[],
  rows: unknown[][]
): TableResult {
  return {
    slot,
    label,
    columns,
    rows,
    totalRowCount: rows.length,
    truncated: false,
  };
}

export function getMockTableForProfile(
  profileId: SourceProfileId,
  slot: number,
  label?: string
): TableResult {
  const meta = getProfileMeta(profileId);
  return makeTable(
    slot,
    label ?? meta.defaultLabel,
    getProfileColumns(profileId),
    buildProfileRows(profileId).map((row) => [...row])
  );
}

/** All five profiles as if loaded into slots 0–4 (legacy / tests). */
export const MOCK_TABLES: TableResult[] = ALL_PROFILE_IDS.map(
  (profileId, slot) => getMockTableForProfile(profileId, slot)
);

export function applyRowLimit(
  tables: TableResult[],
  limit: RowLimitMode
): TableResult[] {
  if (limit === 0) {
    return tables.map((t) => ({
      ...t,
      totalRowCount: t.rows.length,
      truncated: false,
    }));
  }

  return tables.map((t) => {
    const total = t.rows.length;
    const truncated = total > limit;
    const rows = truncated ? t.rows.slice(0, limit) : t.rows;
    return {
      ...t,
      rows,
      totalRowCount: total,
      truncated,
    };
  });
}

export function getMockTables(limit: RowLimitMode = 1000): TableResult[] {
  return applyRowLimit(
    MOCK_TABLES.map((t) => ({ ...t, rows: t.rows.map((row) => [...row]) })),
    limit
  );
}
