export function shouldSyncScroll(lockEnabled: boolean): boolean {
  return lockEnabled;
}

export function getEffectiveRowCount(
  mainCount: number,
  paneCount: number,
  lockEnabled: boolean
): number {
  if (lockEnabled) {
    return mainCount;
  }
  return paneCount;
}

export function getEffectiveColumns(
  mainCols: string[],
  paneCols: string[],
  lockEnabled: boolean
): string[] {
  if (!lockEnabled) {
    return paneCols;
  }
  if (paneCols.length >= mainCols.length) {
    return paneCols;
  }
  return mainCols;
}

export function isPaddingRow(
  rowIndex: number,
  paneRowCount: number,
  lockEnabled: boolean
): boolean {
  return lockEnabled && rowIndex >= paneRowCount;
}

export function isPaddingColumn(
  colIndex: number,
  paneColCount: number,
  lockEnabled: boolean
): boolean {
  return lockEnabled && colIndex >= paneColCount;
}
