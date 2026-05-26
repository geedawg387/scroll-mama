/** Simulated file-read delay per source index in mock/demo mode (ms). */
export function getMockFileReadDelayMs(sourceIndex: number): number {
  if (sourceIndex < 2) {
    return 200;
  }
  const slowTiers = [2500, 5000, 10_000];
  return slowTiers[sourceIndex - 2] ?? 10_000;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface MockLoadProgress {
  sourceIndex: number;
  sourceCount: number;
  label: string;
  path: string;
}

export function formatMockLoadStatus(progress: MockLoadProgress): string {
  const n = progress.sourceIndex + 1;
  return `Reading file ${n} of ${progress.sourceCount}: ${progress.label} (${progress.path})…`;
}
