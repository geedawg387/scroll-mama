export function rowKey(row: unknown[]): string {
  return JSON.stringify(row);
}

export function getIdColumnIndex(columns: string[]): number {
  const named = columns.indexOf("id");
  return named >= 0 ? named : 0;
}

export function findRowIndicesById(
  rows: unknown[][],
  idIndex: number,
  targetId: unknown
): number[] {
  const indices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i][idIndex] === targetId) {
      indices.push(i);
    }
  }
  return indices;
}

export function findMatchingRowIndices(
  rows: unknown[][],
  targetKey: string
): number[] {
  const indices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (rowKey(rows[i]) === targetKey) {
      indices.push(i);
    }
  }
  return indices;
}

export function buildMatchMap(
  mainRows: unknown[][],
  followerRows: unknown[][]
): Map<number, number[]> {
  const map = new Map<number, number[]>();
  for (let i = 0; i < mainRows.length; i++) {
    const key = rowKey(mainRows[i]);
    const matches = findMatchingRowIndices(followerRows, key);
    if (matches.length > 0) {
      map.set(i, matches);
    }
  }
  return map;
}

export function buildHighlightsBySlot(
  mainRows: unknown[][],
  mainColumns: string[],
  followers: { slot: number; rows: unknown[][]; columns: string[] }[],
  selectedMainIndex: number | null,
  lockEnabled: boolean
): Map<number, Set<number>> {
  const result = new Map<number, Set<number>>();
  if (selectedMainIndex === null || selectedMainIndex < 0) {
    return result;
  }
  const mainRow = mainRows[selectedMainIndex];
  if (!mainRow) {
    return result;
  }

  if (lockEnabled) {
    for (const { slot } of followers) {
      result.set(slot, new Set([selectedMainIndex]));
    }
    return result;
  }

  const mainIdIndex = getIdColumnIndex(mainColumns);
  const targetId = mainRow[mainIdIndex];
  for (const { slot, rows, columns } of followers) {
    const idIndex = getIdColumnIndex(columns);
    const indices = findRowIndicesById(rows, idIndex, targetId);
    if (indices.length > 0) {
      result.set(slot, new Set(indices));
    }
  }
  return result;
}
