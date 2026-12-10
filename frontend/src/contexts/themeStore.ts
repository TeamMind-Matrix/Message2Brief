// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { createContext } from 'react';

export type ThemeId =
  | 'light'
  | 'dark'
  | 'monochrome'
  | 'obsidian-mono'
  | 'sakura'
  | 'winter'
  | 'lavender'
  | 'matcha';

export type ThemeMode = ThemeId | 'system';
export type FontSizeId = 'sm' | 'md' | 'lg';

export interface ThemeOption {
  id: ThemeMode;
  label: string;
  scheme: 'light' | 'dark' | 'auto';
  swatch: string;
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  { id: 'light', label: 'Indigo Light', scheme: 'light', swatch: '#4f46e5' },
  { id: 'dark', label: 'Midnight Dark', scheme: 'dark', swatch: '#6366f1' },
  { id: 'monochrome', label: 'Monochrome', scheme: 'light', swatch: '#18181b' },
  { id: 'obsidian-mono', label: 'Obsidian Mono', scheme: 'dark', swatch: '#fafafa' },
  { id: 'sakura', label: 'Cherry Blossom', scheme: 'light', swatch: '#db2777' },
  { id: 'winter', label: 'Winter Frost', scheme: 'light', swatch: '#0284c7' },
  { id: 'lavender', label: 'Lavender Haze', scheme: 'light', swatch: '#7c3aed' },
  { id: 'matcha', label: 'Matcha Cream', scheme: 'light', swatch: '#3f7d44' },
  { id: 'system', label: 'System Auto', scheme: 'auto', swatch: '#64748b' },
];

export interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: ThemeId;
  setThemeMode: (mode: ThemeMode) => void;
  toggleLightDark: () => void;
  fontSize: FontSizeId;
  setFontSize: (size: FontSizeId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const FONT_SIZE_OPTIONS: readonly { id: FontSizeId; label: string; px: string }[] = [
  { id: 'sm', label: 'Compact', px: '13px' },
  { id: 'md', label: 'Default', px: '14px' },
  { id: 'lg', label: 'Large', px: '15px' },
];

export const ThemeContext = createContext<ThemeContextValue | null>(null);