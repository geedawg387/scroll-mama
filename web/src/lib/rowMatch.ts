export function rowKey(row: unknown[]): string {
  return JSON.stringify(row);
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
  followers: { slot: number; rows: unknown[][] }[],
  selectedMainIndex: number | null
): Map<number, Set<number>> {
  const result = new Map<number, Set<number>>();
  if (selectedMainIndex === null || selectedMainIndex < 0) {
    return result;
  }
  const mainRow = mainRows[selectedMainIndex];
  if (!mainRow) {
    return result;
  }
  const key = rowKey(mainRow);
  for (const { slot, rows } of followers) {
    const indices = findMatchingRowIndices(rows, key);
    if (indices.length > 0) {
      result.set(slot, new Set(indices));
    }
  }
  return result;
}
