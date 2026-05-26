import type { QueryMeta } from "../types/query";
import type { DatabaseKind } from "../types/connection";
import { databaseLabel } from "../types/connection";
import type { RowLimitMode } from "../types/tableResult";
import { DEMO_DOCS_URL } from "../config/docs";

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
  loadingStatus?: string | null;
  error: string | null;
  providerLabel: string;
  connectedKind: DatabaseKind | null;
  dataReady: boolean;
  missingFollowerCount?: number;
  onAddAllFollowers?: () => void;
  onOpenConnection: () => void;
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
  loadingStatus,
  error,
  providerLabel,
  connectedKind,
  dataReady,
  missingFollowerCount = 0,
  onAddAllFollowers,
  onOpenConnection,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="toolbar-brand">
        <h1 className="app-title">scroll-mama</h1>
        <a
          href={DEMO_DOCS_URL}
          className="demo-docs-link"
          target="_blank"
          rel="noopener noreferrer"
          title="Step-by-step UI demo walkthroughs"
        >
          UI demos
        </a>
      </div>
      <span className="provider-badge">{providerLabel}</span>
      <div className="toolbar-controls">
        <button
          type="button"
          className={`connection-btn ${connectedKind ? "connected" : ""}`}
          onClick={onOpenConnection}
          title="Database connection (runtime credentials)"
        >
          {connectedKind
            ? `${databaseLabel(connectedKind)} connected`
            : "Connect…"}
        </button>
        {queries.length > 0 && (
          <label className="control query-control">
            <span>Query</span>
            <select
              value={selectedQueryId}
              onChange={(e) => onQueryChange(e.target.value)}
              disabled={loading || !dataReady}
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
          className={`refresh-btn${loading && loadingStatus ? " refresh-btn--loading" : ""}`}
          onClick={onRefresh}
          disabled={loading || !dataReady || !selectedQueryId}
          title="Refresh (R)"
          aria-busy={loading}
        >
          {loading ? (loadingStatus ?? "Loading…") : "Refresh"}
        </button>
        {missingFollowerCount > 0 && onAddAllFollowers && (
          <button
            type="button"
            className="bulk-sources-btn"
            onClick={onAddAllFollowers}
            disabled={loading || !dataReady}
            title="Add all remaining comparison sources"
          >
            Add all {missingFollowerCount} followers
          </button>
        )}
        <label className="control lock-control">
          <input
            type="checkbox"
            checked={lockEnabled}
            onChange={(e) => onLockChange(e.target.checked)}
          />
          <span>Lock scrolling (L)</span>
        </label>
        <div className="control row-limit-control" role="group" aria-label="Row limit">
          <button
            type="button"
            className={rowLimit === 1000 ? "active" : ""}
            onClick={() => onRowLimitChange(1000)}
            disabled={loading || !dataReady}
          >
            1,000 rows
          </button>
          <button
            type="button"
            className={rowLimit === 0 ? "active" : ""}
            onClick={() => onRowLimitChange(0)}
            disabled={loading || !dataReady}
          >
            All rows
          </button>
        </div>
      </div>
      {error && <p className="toolbar-error">{error}</p>}
    </header>
  );
}
