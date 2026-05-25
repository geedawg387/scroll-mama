import { useMemo, useState } from "react";
import { Toolbar } from "./components/Toolbar";
import { TablePane } from "./components/TablePane";
import { ScrollLockProvider, useScrollLock } from "./context/ScrollLockContext";
import { getMockTables } from "./data/mockResults";
import { useRowMatching } from "./hooks/useRowMatching";
import type { RowLimitMode } from "./types/tableResult";

function ComparatorApp() {
  const [rowLimit, setRowLimit] = useState<RowLimitMode>(1000);
  const [selectedMainIndex, setSelectedMainIndex] = useState<number | null>(
    null
  );
  const { lockEnabled, setLockEnabled } = useScrollLock();

  const tables = useMemo(() => getMockTables(rowLimit), [rowLimit]);
  const mainTable = tables[0];
  const mainColumns = mainTable?.columns ?? [];
  const mainRowCount = mainTable?.rows.length ?? 0;

  const highlightedBySlot = useRowMatching(tables, selectedMainIndex);

  const handleRowLimitChange = (limit: RowLimitMode) => {
    setRowLimit(limit);
    setSelectedMainIndex(null);
  };

  return (
    <div className="comparator">
      <Toolbar
        lockEnabled={lockEnabled}
        onLockChange={setLockEnabled}
        rowLimit={rowLimit}
        onRowLimitChange={handleRowLimitChange}
      />
      <div className="panes">
        {tables.map((table) => (
          <TablePane
            key={table.slot}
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
