import { useEffect, useMemo, useRef } from "react";
import { useScrollLock } from "../context/ScrollLockContext";
import { alignFollowerRowsToMain } from "../lib/rowAlign";
import { getEffectiveColumns } from "../lib/scrollSync";
import type { TableResult } from "../types/tableResult";
import { COL_WIDTH, VirtualGrid } from "./VirtualGrid";

interface TablePaneProps {
  table: TableResult;
  mainRows: unknown[][];
  mainColumns: string[];
  mainRowCount: number;
  highlightedIndices: Set<number>;
  diffCellsByRow?: Map<number, Set<string>>;
  selectedMainIndex: number | null;
  onSelectMainRow: (index: number | null) => void;
  onSetAsMain?: () => void;
  focused?: boolean;
}

export function TablePane({
  table,
  mainRows,
  mainColumns,
  mainRowCount,
  highlightedIndices,
  diffCellsByRow,
  selectedMainIndex,
  onSelectMainRow,
  onSetAsMain,
  focused = false,
}: TablePaneProps) {
  const { lockEnabled, scrollLeft } = useScrollLock();
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const isMain = table.slot === 0;
  const displayColumns = getEffectiveColumns(
    mainColumns,
    table.columns,
    lockEnabled
  );

  const { displayRows, missingRowIndices } = useMemo(() => {
    if (!lockEnabled || isMain) {
      return {
        displayRows: table.rows,
        missingRowIndices: undefined as Set<number> | undefined,
      };
    }
    const aligned = alignFollowerRowsToMain(
      mainRows,
      mainColumns,
      table.rows,
      table.columns
    );
    return {
      displayRows: aligned.rows,
      missingRowIndices: aligned.missingIndices,
    };
  }, [
    isMain,
    lockEnabled,
    mainColumns,
    mainRows,
    table.columns,
    table.rows,
  ]);

  useEffect(() => {
    if (!lockEnabled) {
      return;
    }
    const el = headerScrollRef.current;
    if (el && el.scrollLeft !== scrollLeft) {
      el.scrollLeft = scrollLeft;
    }
  }, [lockEnabled, scrollLeft]);

  return (
    <section
      className={`table-pane ${isMain ? "main-pane" : ""} ${focused ? "pane-focused" : ""}`}
      tabIndex={focused ? 0 : -1}
    >
      <header className="pane-header">
        <div className="pane-title">
          <span className="pane-label">{table.label}</span>
          {isMain && <span className="badge-main">MAIN</span>}
          {!isMain && onSetAsMain && (
            <button
              type="button"
              className="pane-set-main-btn"
              onClick={onSetAsMain}
              title="Use this source as the main comparison anchor"
            >
              Set as main
            </button>
          )}
        </div>
        {table.truncated && (
          <span className="truncation-banner">
            Showing {table.rows.length.toLocaleString()} of{" "}
            {table.totalRowCount.toLocaleString()} rows
          </span>
        )}
      </header>
      <div className="pane-body">
        <div
          ref={headerScrollRef}
          className="grid-header-scroll"
          onScroll={() => {
            if (lockEnabled && !isMain && headerScrollRef.current) {
              headerScrollRef.current.scrollLeft = scrollLeft;
            }
          }}
        >
          <div
            className="grid-header-row"
            style={{ width: displayColumns.length * COL_WIDTH }}
          >
            {displayColumns.map((col) => (
              <div
                key={col}
                className="grid-header-cell"
                style={{ width: COL_WIDTH }}
              >
                {col}
              </div>
            ))}
          </div>
        </div>
        <VirtualGrid
          columns={table.columns}
          rows={displayRows}
          mainColumns={mainColumns}
          mainRowCount={mainRowCount}
          isMain={isMain}
          highlightedIndices={highlightedIndices}
          diffCellsByRow={diffCellsByRow}
          missingRowIndices={missingRowIndices}
          selectedMainIndex={selectedMainIndex}
          onSelectMainRow={onSelectMainRow}
          onMainScroll={
            isMain
              ? (_top, left) => {
                  if (headerScrollRef.current) {
                    headerScrollRef.current.scrollLeft = left;
                  }
                }
              : undefined
          }
        />
      </div>
    </section>
  );
}
