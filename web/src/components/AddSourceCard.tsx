interface AddSourceCardProps {
  onAdd: () => void;
  onAddAllFollowers?: () => void;
  missingFollowerCount: number;
}

export function AddSourceCard({
  onAdd,
  onAddAllFollowers,
  missingFollowerCount,
}: AddSourceCardProps) {
  return (
    <div className="add-source-card">
      <button type="button" className="add-source-card-primary" onClick={onAdd}>
        <span className="add-source-card-icon">+</span>
        <span className="add-source-card-label">Add comparison source</span>
        <span className="add-source-card-hint">Up to 5 sources total</span>
      </button>
      {missingFollowerCount > 0 && onAddAllFollowers && (
        <button
          type="button"
          className="add-source-card-bulk"
          onClick={onAddAllFollowers}
        >
          Add all {missingFollowerCount} remaining
        </button>
      )}
    </div>
  );
}
