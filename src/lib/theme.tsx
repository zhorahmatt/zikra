"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export type ThemeMode = "system" | "light" | "dark";
type Resolved = "light" | "dark";
/** The overall look: "vivid" is the default, "classic" the earlier sage one. */
export type ThemeStyle = "vivid" | "classic";

const STORAGE_KEY = "zikra_theme";
const STYLE_KEY = "zikra_style";

/** Browser chrome colour: the page background of each look. */
const CHROME: Record<ThemeStyle, Record<Resolved, string>> = {
  vivid: { light: "#fff6ec", dark: "#121027" },
  classic: { light: "#f6f3ec", dark: "#111411" },
};

interface ThemeContextType {
  /** What the user chose. */
  mode: ThemeMode;
  /** What is actually on screen. */
  theme: Resolved;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  style: ThemeStyle;
  setStyle: (style: ThemeStyle) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "system",
  theme: "light",
  setMode: () => {},
  toggleTheme: () => {},
  style: "vivid",
  setStyle: () => {},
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

function readStyle(): ThemeStyle {
  try {
    return localStorage.getItem(STYLE_KEY) === "classic" ? "classic" : "vivid";
  } catch {
    return "vivid";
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
  const style = useSyncExternalStore<ThemeStyle>(subscribe, readStyle, () => "vivid");

  // The inline script in <head> sets these before first paint; keep them in sync afterwards.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-style", style);
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", CHROME[style][theme]));
  }, [theme, style]);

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

  const setStyle = useCallback((next: ThemeStyle) => {
    try {
      if (next === "vivid") localStorage.removeItem(STYLE_KEY);
      else localStorage.setItem(STYLE_KEY, next);
    } catch {
      /* storage blocked */
    }
    emit();
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, theme, setMode, toggleTheme, style, setStyle }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
