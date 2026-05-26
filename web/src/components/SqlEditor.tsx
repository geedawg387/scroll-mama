interface SqlEditorProps {
  sql: string;
  onChange: (sql: string) => void;
  disabled?: boolean;
}

export function SqlEditor({ sql, onChange, disabled }: SqlEditorProps) {
  return (
    <section className="sql-editor" aria-label="SQL editor">
      <label className="sql-editor-label" htmlFor="sql-input">
        SQL
      </label>
      <textarea
        id="sql-input"
        className="sql-editor-input"
        value={sql}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
        rows={3}
      />
    </section>
  );
}
