// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Laptop, Moon, Palette, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FONT_SIZE_OPTIONS, THEME_OPTIONS } from '../contexts/themeStore';
import { useTheme } from '../hooks/useAppContext';

export function ThemeSwitcher() {
  const { themeMode, resolvedTheme, setThemeMode, fontSize, setFontSize } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeOption =
    THEME_OPTIONS.find((opt) => opt.id === themeMode) ?? THEME_OPTIONS[0];
  const resolvedOption =
    THEME_OPTIONS.find((opt) => opt.id === resolvedTheme) ?? THEME_OPTIONS[0];

  const TriggerIcon =
    themeMode === 'system'
      ? Laptop
      : resolvedOption.scheme === 'dark'
        ? Moon
        : Sun;

  return (
    <div className="popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Appearance settings"
      >
        <TriggerIcon size={15} />
        <span>
          {themeMode === 'system'
            ? `System (${resolvedOption.label})`
            : activeOption.label}
        </span>
      </button>

      {open ? (
        <div
          className="popover-menu"
          style={{ width: 240, padding: 10 }}
          role="dialog"
          aria-label="Theme and text size"
        >
          <p className="eyebrow" style={{ marginBottom: 6, paddingInline: 4 }}>
            <Palette size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            THEME
          </p>
          <div className="stack-sm" style={{ gap: 2, maxHeight: 280, overflowY: 'auto' }}>
            {THEME_OPTIONS.map((opt) => {
              const active = themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`popover-item ${active ? 'active' : ''}`}
                  onClick={() => {
                    setThemeMode(opt.id);
                    setOpen(false);
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {opt.id === 'system' ? (
                      <Laptop size={14} />
                    ) : (
                      <span
                        aria-hidden="true"
                        style={{
                          width: 13,
                          height: 13,
                          borderRadius: '9999px',
                          backgroundColor: opt.swatch,
                          border: '1px solid var(--border-strong)',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <span>{opt.label}</span>
                  </span>
                  {active ? <span className="mono">✓</span> : null}
                </button>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', margin: '10px 0' }} />

          <p className="eyebrow" style={{ marginBottom: 6, paddingInline: 4 }}>
            TEXT SIZE
          </p>
          <div style={{ display: 'flex', gap: 6 }}>
            {FONT_SIZE_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-xs ${fontSize === f.id ? 'btn-primary' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setFontSize(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}