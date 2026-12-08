import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ModuleId } from "./types";

type AppContextValue = {
  module: ModuleId;
  setModule: (id: ModuleId) => void;
  projection: boolean;
  toggleProjection: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [module, setModule] = useState<ModuleId>("home");
  const [projection, setProjection] = useState(false);

  const toggleProjection = useCallback(() => {
    setProjection((v) => !v);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("projection", projection);
  }, [projection]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        setProjection((v) => !v);
        return;
      }

      const map: Record<string, ModuleId> = {
        "0": "home",
        "1": "lab",
        "2": "stack",
        "3": "rollcall",
      };
      if (map[e.key]) {
        e.preventDefault();
        setModule(map[e.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({ module, setModule, projection, toggleProjection }),
    [module, projection, toggleProjection],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
