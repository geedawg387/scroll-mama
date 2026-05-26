import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_PROFILE_IDS,
  getProfileMeta,
} from "../data/mockScenario";
import type { ConfiguredSource, SourceProfileId } from "../types/source";

export type AddSourceDialogMode = "main" | "follower";

interface AddSourceDialogProps {
  open: boolean;
  mode: AddSourceDialogMode;
  usedProfileIds: SourceProfileId[];
  error?: string | null;
  onClose: () => void;
  onAdd: (source: Omit<ConfiguredSource, "slot">) => void;
}

export function AddSourceDialog({
  open,
  mode,
  usedProfileIds,
  error: externalError,
  onClose,
  onAdd,
}: AddSourceDialogProps) {
  const labelRef = useRef<HTMLInputElement>(null);
  const availableProfiles = useMemo(
    () => ALL_PROFILE_IDS.filter((id) => !usedProfileIds.includes(id)),
    [usedProfileIds]
  );
  const [profileId, setProfileId] = useState<SourceProfileId>(
    availableProfiles[0] ?? "prod"
  );
  const [label, setLabel] = useState("");
  const [path, setPath] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const nextProfile = availableProfiles[0] ?? "prod";
    setProfileId(nextProfile);
    const meta = getProfileMeta(nextProfile);
    setLabel(meta.defaultLabel);
    setPath("");
    setError(null);
    labelRef.current?.focus();
  }, [open, availableProfiles]);

  const handleProfileChange = (next: SourceProfileId) => {
    setProfileId(next);
    const meta = getProfileMeta(next);
    setLabel(meta.defaultLabel);
    setPath("");
    setError(null);
  };

  if (!open) {
    return null;
  }

  const title =
    mode === "main" ? "Add main source" : "Add comparison source";

  const handleSubmit = () => {
    if (availableProfiles.length === 0) {
      setError("All preset sources are already in use.");
      return;
    }
    const trimmedLabel = label.trim();
    if (!trimmedLabel) {
      setError("Label is required.");
      return;
    }
    onAdd({
      profileId,
      label: trimmedLabel,
      path: path.trim() || undefined,
    });
  };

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
        className="connection-dialog add-source-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-source-title"
      >
        <header className="connection-dialog-header">
          <h2 id="add-source-title">{title}</h2>
          <p className="connection-dialog-note">
            Pick a preset dataset or override with a known fixture path. Mock mode
            does not read files from disk.
          </p>
        </header>
        <div className="connection-dialog-body">
          <label>
            Preset
            <select
              value={profileId}
              onChange={(e) =>
                handleProfileChange(e.target.value as SourceProfileId)
              }
              disabled={availableProfiles.length === 0}
            >
              {availableProfiles.map((id) => (
                <option key={id} value={id}>
                  {getProfileMeta(id).defaultLabel}
                </option>
              ))}
            </select>
          </label>
          <label>
            Label
            <input
              ref={labelRef}
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              autoComplete="off"
            />
          </label>
          <label>
            File path (optional)
            <input
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder={getProfileMeta(profileId).defaultPath}
              autoComplete="off"
            />
          </label>
        </div>
        {(externalError || error) && (
          <p className="connection-dialog-error">{externalError ?? error}</p>
        )}
        <footer className="connection-dialog-footer">
          <button type="button" className="dialog-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="dialog-btn primary"
            onClick={handleSubmit}
            disabled={availableProfiles.length === 0}
          >
            Add source
          </button>
        </footer>
      </div>
    </div>
  );
}
