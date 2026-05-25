import { useEffect, useRef } from "react";
import { useScrollLock } from "../context/ScrollLockContext";
import { getEffectiveColumns } from "../lib/scrollSync";
import type { TableResult } from "../types/tableResult";
import { COL_WIDTH, VirtualGrid } from "./VirtualGrid";

interface TablePaneProps {
  table: TableResult;
  mainColumns: string[];
  mainRowCount: number;
  highlightedIndices: Set<number>;
  selectedMainIndex: number | null;
  onSelectMainRow: (index: number | null) => void;
}

export function TablePane({
  table,
  mainColumns,
  mainRowCount,
  highlightedIndices,
  selectedMainIndex,
  onSelectMainRow,
}: TablePaneProps) {
  const { lockEnabled, scrollLeft } = useScrollLock();
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const isMain = table.slot === 0;
  const displayColumns = getEffectiveColumns(
    mainColumns,
    table.columns,
    lockEnabled
  );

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
    <section className={`table-pane ${isMain ? "main-pane" : ""}`}>
      <header className="pane-header">
        <div className="pane-title">
          <span className="pane-label">{table.label}</span>
          {isMain && <span className="badge-main">MAIN</span>}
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
          rows={table.rows}
          mainColumns={mainColumns}
          mainRowCount={mainRowCount}
          isMain={isMain}
          highlightedIndices={highlightedIndices}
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
