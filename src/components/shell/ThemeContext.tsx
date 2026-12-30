import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemePref = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type UiStyle = 'classic' | 'modern';
export type FontChoice = 'sans' | 'serif' | 'mono';

interface ThemeContextValue {
  themePref: ThemePref;
  resolvedTheme: ResolvedTheme;
  setThemePref: (t: ThemePref) => void;
  uiStyle: UiStyle;
  setUiStyle: (s: UiStyle) => void;
  radius: number;
  setRadius: (r: number) => void;
  fontChoice: FontChoice;
  setFontChoice: (f: FontChoice) => void;
  customizeOpen: boolean;
  setCustomizeOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themePref, setThemePref] = useState<ThemePref>(() => {
    const saved = localStorage.getItem('rui-theme-pref');
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  });

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const [uiStyle, setUiStyle] = useState<UiStyle>(() => {
    const saved = localStorage.getItem('rui-style');
    return saved === 'modern' ? 'modern' : 'classic';
  });

  const [radius, setRadius] = useState<number>(() => {
    const raw = localStorage.getItem('rui-radius');
    if (raw === null) return 10;
    const saved = Number(raw);
    return Number.isFinite(saved) && saved >= 0 ? saved : 10;
  });

  const [fontChoice, setFontChoice] = useState<FontChoice>(() => {
    const saved = localStorage.getItem('rui-font');
    return saved === 'serif' || saved === 'mono' ? saved : 'sans';
  });

  const [customizeOpen, setCustomizeOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme =
    themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-theme-pref', themePref);
    localStorage.setItem('rui-theme-pref', themePref);
  }, [resolvedTheme, themePref]);

  useEffect(() => {
    document.documentElement.setAttribute('data-style', uiStyle);
    localStorage.setItem('rui-style', uiStyle);
  }, [uiStyle]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--radius', `${radius}px`);
    root.style.setProperty('--radius-grow', radius === 0 ? '0' : '1');
    localStorage.setItem('rui-radius', String(radius));
  }, [radius]);

  useEffect(() => {
    const map: Record<FontChoice, string> = {
      sans: 'var(--font-stack-sans)',
      serif: 'var(--font-stack-serif)',
      mono: 'var(--font-stack-mono)',
    };
    document.documentElement.style.setProperty('--font-ui', map[fontChoice]);
    localStorage.setItem('rui-font', fontChoice);
  }, [fontChoice]);

  return (
    <ThemeContext.Provider
      value={{
        themePref,
        resolvedTheme,
        setThemePref,
        uiStyle,
        setUiStyle,
        radius,
        setRadius,
        fontChoice,
        setFontChoice,
        customizeOpen,
        setCustomizeOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
