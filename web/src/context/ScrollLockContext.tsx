import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ScrollLockContextValue {
  lockEnabled: boolean;
  setLockEnabled: (enabled: boolean) => void;
  scrollTop: number;
  scrollLeft: number;
  reportScrollFromMain: (top: number, left: number) => void;
  resetScroll: () => void;
}

const ScrollLockContext = createContext<ScrollLockContextValue | null>(null);

export function ScrollLockProvider({ children }: { children: ReactNode }) {
  const [lockEnabled, setLockEnabled] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const reportScrollFromMain = useCallback((top: number, left: number) => {
    setScrollTop(top);
    setScrollLeft(left);
  }, []);

  const resetScroll = useCallback(() => {
    setScrollTop(0);
    setScrollLeft(0);
  }, []);

  const value = useMemo(
    () => ({
      lockEnabled,
      setLockEnabled,
      scrollTop,
      scrollLeft,
      reportScrollFromMain,
      resetScroll,
    }),
    [lockEnabled, scrollTop, scrollLeft, reportScrollFromMain, resetScroll]
  );

  return (
    <ScrollLockContext.Provider value={value}>
      {children}
    </ScrollLockContext.Provider>
  );
}

export function useScrollLock(): ScrollLockContextValue {
  const ctx = useContext(ScrollLockContext);
  if (!ctx) {
    throw new Error("useScrollLock must be used within ScrollLockProvider");
  }
  return ctx;
}
