import type { RowLimitMode } from "../types/tableResult";

interface ToolbarProps {
  lockEnabled: boolean;
  onLockChange: (enabled: boolean) => void;
  rowLimit: RowLimitMode;
  onRowLimitChange: (limit: RowLimitMode) => void;
}

export function Toolbar({
  lockEnabled,
  onLockChange,
  rowLimit,
  onRowLimitChange,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <h1 className="app-title">scroll-mama</h1>
      <div className="toolbar-controls">
        <label className="control lock-control">
          <input
            type="checkbox"
            checked={lockEnabled}
            onChange={(e) => onLockChange(e.target.checked)}
          />
          <span>Lock scrolling</span>
        </label>
        <div className="control row-limit-control" role="group" aria-label="Row limit">
          <button
            type="button"
            className={rowLimit === 1000 ? "active" : ""}
            onClick={() => onRowLimitChange(1000)}
          >
            1,000 rows
          </button>
          <button
            type="button"
            className={rowLimit === 0 ? "active" : ""}
            onClick={() => onRowLimitChange(0)}
          >
            All rows
          </button>
        </div>
      </div>
    </header>
  );
}
