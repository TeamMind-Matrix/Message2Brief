// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  FONT_SIZE_OPTIONS,
  THEME_OPTIONS,
  ThemeContext,
  type FontSizeId,
  type ThemeId,
  type ThemeMode,
} from './themeStore';

const THEME_STORAGE_KEY = 'client_scope_theme_mode_v2';
const LEGACY_THEME_KEY = 'client_scope_theme_v1';
const FONT_SIZE_KEY = 'client_scope_font_size_v1';
const SIDEBAR_KEY = 'client_scope_sidebar_collapsed_v2';

const DARK_THEMES = new Set<ThemeId>(['dark', 'obsidian-mono']);
const VALID_THEME_MODES = new Set<ThemeMode>(THEME_OPTIONS.map((t) => t.id));

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readInitialThemeMode(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    if (saved && VALID_THEME_MODES.has(saved)) return saved;
    const legacy = window.localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === 'dark') return 'dark';
  } catch {
    // ignore storage access issues
  }
  return 'light';
}

function readInitialFontSize(): FontSizeId {
  try {
    const saved = window.localStorage.getItem(FONT_SIZE_KEY);
    if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
  } catch {
    // ignore
  }
  return 'md';
}

function readInitialSidebar(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === 'true';
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(readInitialThemeMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemDark);
  const [fontSize, setFontSizeState] = useState<FontSizeId>(readInitialFontSize);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(readInitialSidebar);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ThemeId =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.style.colorScheme = DARK_THEMES.has(resolvedTheme)
      ? 'dark'
      : 'light';
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // ignore
    }
  }, [themeMode, resolvedTheme]);

  useEffect(() => {
    const px = FONT_SIZE_OPTIONS.find((f) => f.id === fontSize)?.px ?? '14px';
    document.documentElement.style.setProperty('--font-size-base', px);
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, fontSize);
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
  }, []);

  const toggleLightDark = useCallback(() => {
    setThemeModeState((prev) => {
      const current: ThemeId =
        prev === 'system' ? (getSystemDark() ? 'dark' : 'light') : prev;
      if (current === 'monochrome') return 'obsidian-mono';
      if (current === 'obsidian-mono') return 'monochrome';
      return DARK_THEMES.has(current) ? 'light' : 'dark';
    });
  }, []);

  const setFontSize = useCallback((size: FontSizeId) => {
    setFontSizeState(size);
  }, []);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        resolvedTheme,
        setThemeMode,
        toggleLightDark,
        fontSize,
        setFontSize,
        sidebarCollapsed,
        setSidebarCollapsed,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}