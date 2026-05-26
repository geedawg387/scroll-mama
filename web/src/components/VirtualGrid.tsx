import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useRef } from "react";
import {
  getEffectiveColumns,
  getEffectiveRowCount,
  isPaddingColumn,
  isPaddingRow,
} from "../lib/scrollSync";
import { useScrollLock } from "../context/ScrollLockContext";

export const ROW_HEIGHT = 28;
export const COL_WIDTH = 120;

interface VirtualGridProps {
  columns: string[];
  rows: unknown[][];
  mainColumns: string[];
  mainRowCount: number;
  isMain: boolean;
  highlightedIndices: Set<number>;
  diffCellsByRow?: Map<number, Set<string>>;
  missingRowIndices?: Set<number>;
  selectedMainIndex: number | null;
  onSelectMainRow: (index: number | null) => void;
  onMainScroll?: (top: number, left: number) => void;
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

export function VirtualGrid({
  columns,
  rows,
  mainColumns,
  mainRowCount,
  isMain,
  highlightedIndices,
  diffCellsByRow,
  missingRowIndices,
  selectedMainIndex,
  onSelectMainRow,
  onMainScroll,
}: VirtualGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { lockEnabled, scrollTop, scrollLeft, reportScrollFromMain } =
    useScrollLock();

  const effectiveCols = getEffectiveColumns(
    mainColumns,
    columns,
    lockEnabled
  );
  const effectiveRowCount = getEffectiveRowCount(
    mainRowCount,
    rows.length,
    lockEnabled
  );

  const rowVirtualizer = useVirtualizer({
    count: effectiveRowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  useEffect(() => {
    if (!lockEnabled || isMain) {
      return;
    }
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    if (el.scrollTop !== scrollTop) {
      el.scrollTop = scrollTop;
    }
    if (el.scrollLeft !== scrollLeft) {
      el.scrollLeft = scrollLeft;
    }
  }, [lockEnabled, isMain, scrollTop, scrollLeft]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    if (lockEnabled && !isMain) {
      if (el.scrollTop !== scrollTop) {
        el.scrollTop = scrollTop;
      }
      if (el.scrollLeft !== scrollLeft) {
        el.scrollLeft = scrollLeft;
      }
      return;
    }
    if (isMain) {
      if (lockEnabled) {
        reportScrollFromMain(el.scrollTop, el.scrollLeft);
      }
      onMainScroll?.(el.scrollTop, el.scrollLeft);
    }
  };

  const gridWidth = effectiveCols.length * COL_WIDTH;

  return (
    <div
      ref={scrollRef}
      className="virtual-grid-scroll"
      onScroll={handleScroll}
    >
      <div
        className="virtual-grid-inner"
        style={{ width: gridWidth, height: rowVirtualizer.getTotalSize() }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const rowIndex = virtualRow.index;
          const isGapRow = missingRowIndices?.has(rowIndex) ?? false;
          const isPadRow =
            !isGapRow &&
            isPaddingRow(rowIndex, rows.length, lockEnabled);
          const dataRow = isPadRow ? null : rows[rowIndex];
          const isSelected = isMain && selectedMainIndex === rowIndex;
          const isHighlighted = highlightedIndices.has(rowIndex);
          const rowClass = [
            "grid-row",
            rowIndex % 2 === 0 ? "zebra-even" : "zebra-odd",
            isGapRow || isPadRow ? "padding-row" : "",
            isSelected ? "selected" : "",
            isHighlighted ? "highlighted" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div
              key={virtualRow.key}
              className={rowClass}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: gridWidth,
                height: ROW_HEIGHT,
                transform: `translateY(${virtualRow.start}px)`,
              }}
              onClick={() => {
                if (!isMain || isPadRow || isGapRow) {
                  return;
                }
                if (selectedMainIndex === rowIndex) {
                  onSelectMainRow(null);
                } else {
                  onSelectMainRow(rowIndex);
                }
              }}
            >
              {effectiveCols.map((col, colIndex) => {
                const isPadCol = isPaddingColumn(
                  colIndex,
                  columns.length,
                  lockEnabled
                );
                let cellValue = "";
                if (!isPadRow && !isPadCol && dataRow) {
                  const dataColIndex = columns.indexOf(col);
                  if (dataColIndex >= 0) {
                    cellValue = formatCell(dataRow[dataColIndex]);
                  }
                }
                const isMissingData =
                  isGapRow ||
                  (diffCellsByRow?.get(rowIndex)?.has(col) ?? false);
                const isDiffCell = !isMain && !isPadRow && isMissingData;
                return (
                  <div
                    key={`${rowIndex}-${col}`}
                    className={[
                      "grid-cell",
                      (isPadCol || isPadRow || isGapRow) && !isDiffCell
                        ? "padding-cell"
                        : "",
                      isDiffCell ? "diff-cell" : "",
                      isGapRow && isDiffCell ? "missing-cell" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{ width: COL_WIDTH }}
                    title={col}
                  >
                    {cellValue}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
