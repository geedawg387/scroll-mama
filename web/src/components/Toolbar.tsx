import type { QueryMeta } from "../api/client";
import type { RowLimitMode } from "../types/tableResult";

interface ToolbarProps {
  lockEnabled: boolean;
  onLockChange: (enabled: boolean) => void;
  rowLimit: RowLimitMode;
  onRowLimitChange: (limit: RowLimitMode) => void;
  queries: QueryMeta[];
  selectedQueryId: string;
  onQueryChange: (id: string) => void;
  onRefresh: () => void;
  loading: boolean;
  error: string | null;
}

export function Toolbar({
  lockEnabled,
  onLockChange,
  rowLimit,
  onRowLimitChange,
  queries,
  selectedQueryId,
  onQueryChange,
  onRefresh,
  loading,
  error,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <h1 className="app-title">scroll-mama</h1>
      <div className="toolbar-controls">
        {queries.length > 0 && (
          <label className="control query-control">
            <span>Query</span>
            <select
              value={selectedQueryId}
              onChange={(e) => onQueryChange(e.target.value)}
              disabled={loading}
            >
              {queries.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          className="refresh-btn"
          onClick={onRefresh}
          disabled={loading || !selectedQueryId}
          title="Reload data from backend"
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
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
            disabled={loading}
          >
            1,000 rows
          </button>
          <button
            type="button"
            className={rowLimit === 0 ? "active" : ""}
            onClick={() => onRowLimitChange(0)}
            disabled={loading}
          >
            All rows
          </button>
        </div>
      </div>
      {error && <p className="toolbar-error">{error}</p>}
    </header>
  );
}
