import { useCallback, useEffect, useState } from "react";
import { executeQuery, fetchQueries, type QueryMeta } from "./api/client";
import { Toolbar } from "./components/Toolbar";
import { TablePane } from "./components/TablePane";
import { ScrollLockProvider, useScrollLock } from "./context/ScrollLockContext";
import { useRowMatching } from "./hooks/useRowMatching";
import type { RowLimitMode, TableResult } from "./types/tableResult";

function ComparatorApp() {
  const [rowLimit, setRowLimit] = useState<RowLimitMode>(1000);
  const [selectedMainIndex, setSelectedMainIndex] = useState<number | null>(
    null
  );
  const [queries, setQueries] = useState<QueryMeta[]>([]);
  const [selectedQueryId, setSelectedQueryId] = useState("");
  const [tables, setTables] = useState<TableResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshEpoch, setRefreshEpoch] = useState(0);
  const { lockEnabled, setLockEnabled, resetScroll } = useScrollLock();

  const loadData = useCallback(
    async (queryId: string, limit: RowLimitMode, clearSelection: boolean) => {
      if (!queryId) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const results = await executeQuery(queryId, limit);
        setTables(results);
        if (clearSelection) {
          setSelectedMainIndex(null);
          resetScroll();
          setRefreshEpoch((n) => n + 1);
        }
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Failed to load data. Is the backend running on :8080?"
        );
        setTables([]);
      } finally {
        setLoading(false);
      }
    },
    [resetScroll]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchQueries();
        if (cancelled) {
          return;
        }
        setQueries(list);
        const defaultId = list[0]?.id ?? "";
        setSelectedQueryId(defaultId);
        if (defaultId) {
          await loadData(defaultId, rowLimit, true);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "Failed to connect to API. Run scripts\\dev-backend.ps1"
          );
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const mainTable = tables[0];
  const mainColumns = mainTable?.columns ?? [];
  const mainRowCount = mainTable?.rows.length ?? 0;
  const highlightedBySlot = useRowMatching(tables, selectedMainIndex);

  const handleRowLimitChange = (limit: RowLimitMode) => {
    setRowLimit(limit);
    loadData(selectedQueryId, limit, true);
  };

  const handleQueryChange = (id: string) => {
    setSelectedQueryId(id);
    loadData(id, rowLimit, true);
  };

  const handleRefresh = () => {
    loadData(selectedQueryId, rowLimit, true);
  };

  return (
    <div className="comparator">
      <Toolbar
        lockEnabled={lockEnabled}
        onLockChange={setLockEnabled}
        rowLimit={rowLimit}
        onRowLimitChange={handleRowLimitChange}
        queries={queries}
        selectedQueryId={selectedQueryId}
        onQueryChange={handleQueryChange}
        onRefresh={handleRefresh}
        loading={loading}
        error={error}
      />
      <div className={`panes ${loading ? "loading" : ""}`}>
        {tables.length === 0 && !loading && !error && (
          <p className="empty-state">No data loaded.</p>
        )}
        {tables.map((table) => (
          <TablePane
            key={`${table.slot}-${refreshEpoch}`}
            table={table}
            mainColumns={mainColumns}
            mainRowCount={mainRowCount}
            highlightedIndices={
              highlightedBySlot.get(table.slot) ?? new Set()
            }
            selectedMainIndex={selectedMainIndex}
            onSelectMainRow={setSelectedMainIndex}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ScrollLockProvider>
      <ComparatorApp />
    </ScrollLockProvider>
  );
}
