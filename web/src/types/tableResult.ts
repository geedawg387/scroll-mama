export interface TableResult {
  slot: number;
  label: string;
  columns: string[];
  rows: unknown[][];
  totalRowCount: number;
  truncated: boolean;
}

export type RowLimitMode = 1000 | 0;
