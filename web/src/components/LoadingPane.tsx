interface LoadingPaneProps {
  label: string;
  slot: number;
}

export function LoadingPane({ label, slot }: LoadingPaneProps) {
  const isMain = slot === 0;

  return (
    <section
      className={`table-pane ${isMain ? "main-pane" : ""}`}
      aria-busy="true"
    >
      <header className="pane-header">
        <div className="pane-title">
          <span className="pane-label">{label}</span>
          {isMain && <span className="badge-main">MAIN</span>}
        </div>
      </header>
      <div className="pane-body pane-loading-body" role="status" aria-live="polite">
        Data loading…
      </div>
    </section>
  );
}
