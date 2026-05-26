import { DEMO_DOCS_URL } from "../config/docs";

interface WelcomeEmptyStateProps {
  onAddMainSource: () => void;
  onLoadFullDemo: () => void;
}

export function WelcomeEmptyState({
  onAddMainSource,
  onLoadFullDemo,
}: WelcomeEmptyStateProps) {
  return (
    <div className="welcome-empty-state">
      <h2>Compare up to five data sources</h2>
      <p>
        Add a main source first, then comparison sources. Or load the full demo
        set in one step.
      </p>
      <div className="welcome-actions">
        <button type="button" className="welcome-cta-btn" onClick={onAddMainSource}>
          Add main source
        </button>
        <button
          type="button"
          className="welcome-secondary-btn"
          onClick={onLoadFullDemo}
        >
          Load full demo (5 sources)
        </button>
      </div>
      <p className="welcome-docs-hint">
        New here?{" "}
        <a href={DEMO_DOCS_URL} target="_blank" rel="noopener noreferrer">
          Open the UI demo walkthroughs
        </a>
      </p>
    </div>
  );
}
