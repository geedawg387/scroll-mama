import { getIdColumnIndex } from "./rowDiff";

export interface AlignedFollowerRows {
  rows: unknown[][];
  /** Row indices (main order) where a placeholder was inserted */
  missingIndices: Set<number>;
}

/**
 * Builds one placeholder row per follower column; copies main id into id column when present.
 */
export function buildPlaceholderRow(
  followerColumns: string[],
  mainRow: unknown[],
  mainColumns: string[]
): unknown[] {
  const mainIdIndex = getIdColumnIndex(mainColumns);
  const mainId = mainRow[mainIdIndex];
  return followerColumns.map((col) => (col === "id" ? mainId : null));
}

/**
 * Reorders follower rows to match main row order by id. Inserts blank rows where the follower lacks an id.
 */
export function alignFollowerRowsToMain(
  mainRows: unknown[][],
  mainColumns: string[],
  followerRows: unknown[][],
  followerColumns: string[]
): AlignedFollowerRows {
  const missingIndices = new Set<number>();
  if (mainRows.length === 0) {
    return { rows: [], missingIndices };
  }

  const mainIdIndex = getIdColumnIndex(mainColumns);
  const followerIdIndex = getIdColumnIndex(followerColumns);
  const followerById = new Map<unknown, unknown[]>();
  for (const row of followerRows) {
    followerById.set(row[followerIdIndex], row);
  }

  const rows: unknown[][] = [];
  for (let i = 0; i < mainRows.length; i++) {
    const mainRow = mainRows[i];
    const id = mainRow[mainIdIndex];
    const match = followerById.get(id);
    if (match) {
      rows.push(match);
    } else {
      rows.push(buildPlaceholderRow(followerColumns, mainRow, mainColumns));
      missingIndices.add(i);
    }
  }

  return { rows, missingIndices };
}
