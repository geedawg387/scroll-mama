import { useEffect, useRef } from "react";
import {
  databaseLabel,
  defaultCredentials,
  type DatabaseKind,
  type DbCredentials,
} from "../types/connection";

interface ConnectionDialogProps {
  open: boolean;
  credentials: DbCredentials;
  error: string | null;
  onChange: (credentials: DbCredentials) => void;
  onClose: () => void;
  onConnect: () => void;
}

export function ConnectionDialog({
  open,
  credentials,
  error,
  onChange,
  onClose,
  onConnect,
}: ConnectionDialogProps) {
  const hostRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      hostRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const update = (field: keyof DbCredentials, value: string) => {
    onChange({ ...credentials, [field]: value });
  };

  const handleKindChange = (kind: DatabaseKind) => {
    onChange(defaultCredentials(kind));
  };

  const dbName = databaseLabel(credentials.kind);
  const databaseFieldLabel =
    credentials.kind === "oracle" ? "Service / SID" : "Database";

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="connection-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="connection-title"
      >
        <header className="connection-dialog-header">
          <h2 id="connection-title">Database connection</h2>
          <p className="connection-dialog-note">
            Credentials are used at runtime only — never stored on disk.
          </p>
        </header>
        <div className="connection-dialog-body">
          <label>
            Database type
            <select
              value={credentials.kind}
              onChange={(e) =>
                handleKindChange(e.target.value as DatabaseKind)
              }
            >
              <option value="oracle">Oracle</option>
              <option value="mysql">MySQL</option>
            </select>
          </label>
          <label>
            Host
            <input
              ref={hostRef}
              type="text"
              value={credentials.host}
              onChange={(e) => update("host", e.target.value)}
              placeholder="db.example.com"
              autoComplete="off"
            />
          </label>
          <label>
            Port
            <input
              type="text"
              value={credentials.port}
              onChange={(e) => update("port", e.target.value)}
              placeholder={credentials.kind === "oracle" ? "1521" : "3306"}
              autoComplete="off"
            />
          </label>
          <label>
            {databaseFieldLabel}
            <input
              type="text"
              value={credentials.database}
              onChange={(e) => update("database", e.target.value)}
              placeholder={credentials.kind === "oracle" ? "ORCL" : "app_db"}
              autoComplete="off"
            />
          </label>
          <label>
            Username
            <input
              type="text"
              value={credentials.username}
              onChange={(e) => update("username", e.target.value)}
              autoComplete="off"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => update("password", e.target.value)}
              autoComplete="new-password"
            />
          </label>
        </div>
        {error && <p className="connection-dialog-error">{error}</p>}
        <footer className="connection-dialog-footer">
          <button type="button" className="dialog-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="dialog-btn primary" onClick={onConnect}>
            Connect to {dbName} (mock)
          </button>
        </footer>
      </div>
    </div>
  );
}
