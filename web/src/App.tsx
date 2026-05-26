import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AddSourceDialog,
  type AddSourceDialogMode,
} from "./components/AddSourceDialog";
import { AddSourceCard } from "./components/AddSourceCard";
import { ConnectionDialog } from "./components/ConnectionDialog";
import { SqlEditor } from "./components/SqlEditor";
import { Toolbar } from "./components/Toolbar";
import { LoadingPane } from "./components/LoadingPane";
import { TablePane } from "./components/TablePane";
import { WelcomeEmptyState } from "./components/WelcomeEmptyState";
import { ScrollLockProvider, useScrollLock } from "./context/ScrollLockContext";
import {
  executeMockQuery,
  fetchMockQueries,
  formatMockLoadStatus,
  resolveSourceProfile,
  validateAddSource,
} from "./data/mockDataService";
import { getMockQueryById } from "./data/mockQueries";
import {
  appendFollowerProfiles,
  assignSourceSlots,
  buildFullDemoSources,
  getMissingFollowerProfiles,
  setMainBySlot,
} from "./lib/sourceLayout";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useRowDiff } from "./hooks/useRowDiff";
import { useRowMatching } from "./hooks/useRowMatching";
import {
  databaseLabel,
  defaultCredentials,
  isDbCredentialsComplete,
  type DbCredentials,
} from "./types/connection";
import type { QueryMeta } from "./types/query";
import type { ConfiguredSource } from "./types/source";
import type { RowLimitMode, TableResult } from "./types/tableResult";

const EMPTY_CREDENTIALS: DbCredentials = defaultCredentials("oracle");

function ComparatorApp() {
  const [rowLimit, setRowLimit] = useState<RowLimitMode>(1000);
  const [selectedMainIndex, setSelectedMainIndex] = useState<number | null>(
    null
  );
  const [focusedPane, setFocusedPane] = useState(0);
  const [queries, setQueries] = useState<QueryMeta[]>([]);
  const [selectedQueryId, setSelectedQueryId] = useState("");
  const [editedSql, setEditedSql] = useState("");
  const [sources, setSources] = useState<ConfiguredSource[]>([]);
  const [tables, setTables] = useState<TableResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshEpoch, setRefreshEpoch] = useState(0);
  const [connectionOpen, setConnectionOpen] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [credentials, setCredentials] =
    useState<DbCredentials>(EMPTY_CREDENTIALS);
  const [connectedKind, setConnectedKind] = useState<
    DbCredentials["kind"] | null
  >(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addDialogMode, setAddDialogMode] =
    useState<AddSourceDialogMode>("main");
  const [addDialogError, setAddDialogError] = useState<string | null>(null);
  const { lockEnabled, setLockEnabled, resetScroll } = useScrollLock();

  const providerLabel = connectedKind
    ? sources.length > 0
      ? `Provider: ${databaseLabel(connectedKind)} (mock) · ${sources.length} source(s)`
      : `Provider: ${databaseLabel(connectedKind)} (mock)`
    : sources.length > 0
      ? `Provider: File (mock) · ${sources.length} source(s)`
      : "Provider: File (mock)";

  const usedProfileIds = useMemo(
    () => sources.map((source) => resolveSourceProfile(source)),
    [sources]
  );

  const missingFollowerCount = useMemo(
    () => getMissingFollowerProfiles(sources).length,
    [sources]
  );

  const loadData = useCallback(
    async (
      queryId: string,
      sql: string,
      limit: RowLimitMode,
      activeSources: ConfiguredSource[],
      clearSelection: boolean
    ) => {
      if (!queryId || activeSources.length === 0) {
        return;
      }
      setLoading(true);
      setError(null);
      setLoadingStatus(null);
      try {
        const results = await executeMockQuery(
          queryId,
          sql,
          limit,
          activeSources,
          {
            onProgress: (progress) => {
              setLoadingStatus(formatMockLoadStatus(progress));
            },
            onPartialResults: (partial) => {
              setTables(partial);
            },
          }
        );
        setTables(results);
        if (clearSelection) {
          setSelectedMainIndex(null);
          resetScroll();
          setRefreshEpoch((n) => n + 1);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load mock data.");
        setTables([]);
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
    },
    [resetScroll]
  );

  const applySourcesAndLoad = useCallback(
    (nextSources: ConfiguredSource[], clearSelection = true) => {
      const normalized = assignSourceSlots(nextSources);
      setSources(normalized);
      if (selectedQueryId) {
        loadData(selectedQueryId, editedSql, rowLimit, normalized, clearSelection);
      }
    },
    [editedSql, loadData, rowLimit, selectedQueryId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await fetchMockQueries();
      if (cancelled) {
        return;
      }
      setQueries(list);
      const defaultId = list[0]?.id ?? "";
      const defaultSql = list[0]?.sql ?? "";
      setSelectedQueryId(defaultId);
      setEditedSql(defaultSql);
      setInitializing(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const mainTable = tables[0];
  const mainColumns = mainTable?.columns ?? [];
  const mainRowCount = mainTable?.rows.length ?? 0;
  const highlightedBySlot = useRowMatching(tables, selectedMainIndex);
  const diffCellsBySlot = useRowDiff(tables);

  const openAddDialog = (mode: AddSourceDialogMode) => {
    setAddDialogMode(mode);
    setAddDialogError(null);
    setAddDialogOpen(true);
  };

  const handleAddSource = (candidate: Omit<ConfiguredSource, "slot">) => {
    const validationError = validateAddSource(sources, candidate, addDialogMode);
    if (validationError) {
      setAddDialogError(validationError);
      return;
    }

    const slot = addDialogMode === "main" ? 0 : sources.length;
    const nextSources = assignSourceSlots([
      ...sources,
      { ...candidate, slot },
    ]);
    setAddDialogOpen(false);
    setAddDialogError(null);
    applySourcesAndLoad(nextSources, true);
  };

  const handleLoadFullDemo = () => {
    applySourcesAndLoad(buildFullDemoSources(), true);
  };

  const handleAddAllFollowers = () => {
    const missing = getMissingFollowerProfiles(sources);
    if (missing.length === 0) {
      return;
    }
    applySourcesAndLoad(appendFollowerProfiles(sources, missing), true);
  };

  const handleSetAsMain = (slot: number) => {
    if (slot === 0 || loading) {
      return;
    }
    const nextSources = setMainBySlot(sources, slot);
    setFocusedPane(0);
    applySourcesAndLoad(nextSources, true);
  };

  const handleRowLimitChange = (limit: RowLimitMode) => {
    setRowLimit(limit);
    loadData(selectedQueryId, editedSql, limit, sources, true);
  };

  const handleQueryChange = (id: string) => {
    const query = getMockQueryById(id);
    const sql = query?.sql ?? "";
    setSelectedQueryId(id);
    setEditedSql(sql);
    loadData(id, sql, rowLimit, sources, true);
  };

  const handleRefresh = useCallback(() => {
    loadData(selectedQueryId, editedSql, rowLimit, sources, true);
  }, [editedSql, loadData, rowLimit, selectedQueryId, sources]);

  const handleMoveSelection = useCallback(
    (delta: -1 | 1) => {
      if (mainRowCount === 0) {
        return;
      }
      setSelectedMainIndex((current) => {
        if (current === null) {
          return delta > 0 ? 0 : mainRowCount - 1;
        }
        const next = current + delta;
        if (next < 0 || next >= mainRowCount) {
          return current;
        }
        return next;
      });
    },
    [mainRowCount]
  );

  const shortcutHandlers = useMemo(
    () => ({
      onRefresh: handleRefresh,
      onToggleLock: () => setLockEnabled(!lockEnabled),
      onMoveSelection: handleMoveSelection,
      onFocusPane: setFocusedPane,
      onClearSelection: () => setSelectedMainIndex(null),
    }),
    [handleMoveSelection, handleRefresh, lockEnabled, setLockEnabled]
  );

  useKeyboardShortcuts(
    shortcutHandlers,
    !loading && !initializing && sources.length > 0
  );

  const handleConnect = () => {
    if (!isDbCredentialsComplete(credentials)) {
      setConnectionError("Fill in all connection fields.");
      return;
    }
    setConnectedKind(credentials.kind);
    setConnectionOpen(false);
    setConnectionError(null);
  };

  const dataReady = sources.length > 0;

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
        loading={loading || initializing}
        loadingStatus={loadingStatus}
        error={error}
        providerLabel={providerLabel}
        connectedKind={connectedKind}
        dataReady={dataReady}
        missingFollowerCount={missingFollowerCount}
        onAddAllFollowers={
          missingFollowerCount > 0 ? handleAddAllFollowers : undefined
        }
        onOpenConnection={() => {
          setConnectionError(null);
          setConnectionOpen(true);
        }}
      />
      <SqlEditor
        sql={editedSql}
        onChange={setEditedSql}
        disabled={loading || initializing || !dataReady || !selectedQueryId}
      />
      <div className={`panes ${loading && tables.length === 0 ? "loading" : ""}`}>
        {loading && loadingStatus && (
          <p className="load-status" role="status" aria-live="assertive">
            {loadingStatus}
          </p>
        )}
        {sources.length === 0 && !initializing && (
          <WelcomeEmptyState
            onAddMainSource={() => openAddDialog("main")}
            onLoadFullDemo={handleLoadFullDemo}
          />
        )}
        {sources.length > 0 && tables.length === 0 && !loading && !error && (
          <p className="empty-state">
            {sources.length} source(s) configured. Click Refresh to load data.
          </p>
        )}
        {sources.map((source) => {
          const table = tables.find((t) => t.slot === source.slot);
          if (table) {
            return (
              <TablePane
                key={`${table.slot}-${refreshEpoch}`}
                table={table}
                mainRows={mainTable?.rows ?? []}
                mainColumns={mainColumns}
                mainRowCount={mainRowCount}
                highlightedIndices={
                  highlightedBySlot.get(table.slot) ?? new Set()
                }
                diffCellsByRow={diffCellsBySlot.get(table.slot)}
                selectedMainIndex={selectedMainIndex}
                onSelectMainRow={setSelectedMainIndex}
                onSetAsMain={
                  table.slot !== 0
                    ? () => handleSetAsMain(table.slot)
                    : undefined
                }
                focused={focusedPane === table.slot}
              />
            );
          }
          if (loading) {
            return (
              <LoadingPane
                key={`loading-${source.slot}`}
                label={source.label}
                slot={source.slot}
              />
            );
          }
          return null;
        })}
        {sources.length > 0 && sources.length < 5 && (
          <AddSourceCard
            onAdd={() => openAddDialog("follower")}
            onAddAllFollowers={handleAddAllFollowers}
            missingFollowerCount={missingFollowerCount}
          />
        )}
      </div>
      <ConnectionDialog
        open={connectionOpen}
        credentials={credentials}
        error={connectionError}
        onChange={setCredentials}
        onClose={() => {
          setConnectionOpen(false);
          setConnectionError(null);
        }}
        onConnect={handleConnect}
      />
      <AddSourceDialog
        open={addDialogOpen}
        mode={addDialogMode}
        usedProfileIds={usedProfileIds}
        error={addDialogError}
        onClose={() => {
          setAddDialogOpen(false);
          setAddDialogError(null);
        }}
        onAdd={handleAddSource}
      />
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
