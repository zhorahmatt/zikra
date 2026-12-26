"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type ThemeMode = "system" | "light" | "dark";
type Resolved = "light" | "dark";

const STORAGE_KEY = "zikra_theme";

interface ThemeContextType {
  /** What the user chose. */
  mode: ThemeMode;
  /** What is actually on screen. */
  theme: Resolved;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "system",
  theme: "light",
  setMode: () => {},
  toggleTheme: () => {},
});

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function readMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

function systemTheme(): Resolved {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", listener);
    window.removeEventListener("storage", listener);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore<ThemeMode>(subscribe, readMode, () => "system");
  const system = useSyncExternalStore<Resolved>(subscribe, systemTheme, () => "light");
  const theme: Resolved = mode === "system" ? system : mode;

  // The inline script in <head> sets this before first paint; keep it in sync afterwards.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", theme === "dark" ? "#111411" : "#f6f3ec"));
  }, [theme]);

  const setMode = useCallback((next: ThemeMode) => {
    try {
      if (next === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked */
    }
    emit();
  }, []);

  const toggleTheme = useCallback(() => {
    setMode(theme === "light" ? "dark" : "light");
  }, [theme, setMode]);

  return <ThemeContext.Provider value={{ mode, theme, setMode, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
