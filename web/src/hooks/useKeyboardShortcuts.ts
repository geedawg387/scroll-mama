import { useEffect } from "react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

interface KeyboardShortcutHandlers {
  onRefresh: () => void;
  onToggleLock: () => void;
  onMoveSelection: (delta: -1 | 1) => void;
  onFocusPane: (slot: number) => void;
  onClearSelection: () => void;
}

export function useKeyboardShortcuts(
  handlers: KeyboardShortcutHandlers,
  enabled: boolean
): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (isEditableTarget(event.target)) {
        return;
      }

      const key = event.key;

      if (key === "r" || key === "R") {
        event.preventDefault();
        handlers.onRefresh();
        return;
      }
      if (key === "l" || key === "L") {
        event.preventDefault();
        handlers.onToggleLock();
        return;
      }
      if (key === "ArrowUp") {
        event.preventDefault();
        handlers.onMoveSelection(-1);
        return;
      }
      if (key === "ArrowDown") {
        event.preventDefault();
        handlers.onMoveSelection(1);
        return;
      }
      if (key === "Escape") {
        event.preventDefault();
        handlers.onClearSelection();
        return;
      }
      if (key >= "1" && key <= "5") {
        event.preventDefault();
        handlers.onFocusPane(Number(key) - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, handlers]);
}
