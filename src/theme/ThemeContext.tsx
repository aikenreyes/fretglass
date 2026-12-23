import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'system' | 'light' | 'dark';
export type AccentThemeId = 'ocean' | 'monochrome' | 'amber' | 'emerald';

export interface ThemePresetMeta {
  id: AccentThemeId;
  name: string;
  subtitle: string;
  swatchDark: string;
  swatchLight: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'monochrome',
    name: 'Monochrome',
    subtitle: 'Pure neutral glass, no blue',
    swatchDark: '#F4F4F5',
    swatchLight: '#18181B',
  },
  {
    id: 'amber',
    name: 'Amber',
    subtitle: 'Warm acoustic gold',
    swatchDark: '#FBBF24',
    swatchLight: '#B45309',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    subtitle: 'Clean studio green',
    swatchDark: '#34D399',
    swatchLight: '#059669',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    subtitle: 'Classic sky blue',
    swatchDark: '#5AC8FA',
    swatchLight: '#007AFF',
  },
];

export interface ThemePalette {
  isDark: boolean;
  bgGradient: [string, string, string];
  background: string;
  surfaceFallback: string;
  surfaceBorder: string;
  glassTint: string;
  glassStrongTint: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  chordText: string;
  chordBg: string;
  chordBorder: string;
  tabBg: string;
  tabStringLabel: string;
  tabFretText: string;
  danger: string;
  success: string;
  star: string;
}

function buildPalette(accentTheme: AccentThemeId, isDark: boolean): ThemePalette {
  if (accentTheme === 'monochrome') {
    return isDark
      ? {
          isDark: true,
          bgGradient: ['#09090B', '#121215', '#0B0B0E'],
          background: '#09090B',
          surfaceFallback: 'rgba(30, 30, 34, 0.78)',
          surfaceBorder: 'rgba(255, 255, 255, 0.13)',
          glassTint: 'rgba(28, 28, 32, 0.42)',
          glassStrongTint: 'rgba(22, 22, 26, 0.68)',
          text: '#FAFAFA',
          textSecondary: '#A1A1AA',
          textMuted: '#71717A',
          accent: '#F4F4F5',
          accentSoft: 'rgba(244, 244, 245, 0.14)',
          chordText: '#FAFAFA',
          chordBg: 'rgba(255, 255, 255, 0.12)',
          chordBorder: 'rgba(255, 255, 255, 0.28)',
          tabBg: 'rgba(18, 18, 21, 0.7)',
          tabStringLabel: '#E4E4E7',
          tabFretText: '#F4F4F5',
          danger: '#F87171',
          success: '#4ADE80',
          star: '#FBBF24',
        }
      : {
          isDark: false,
          bgGradient: ['#F4F4F5', '#FAFAFA', '#EFEFF1'],
          background: '#F4F4F5',
          surfaceFallback: 'rgba(255, 255, 255, 0.82)',
          surfaceBorder: 'rgba(24, 24, 27, 0.10)',
          glassTint: 'rgba(255, 255, 255, 0.52)',
          glassStrongTint: 'rgba(255, 255, 255, 0.78)',
          text: '#18181B',
          textSecondary: '#52525B',
          textMuted: '#8E8E93',
          accent: '#18181B',
          accentSoft: 'rgba(24, 24, 27, 0.09)',
          chordText: '#18181B',
          chordBg: 'rgba(24, 24, 27, 0.08)',
          chordBorder: 'rgba(24, 24, 27, 0.22)',
          tabBg: 'rgba(255, 255, 255, 0.72)',
          tabStringLabel: '#18181B',
          tabFretText: '#27272A',
          danger: '#DC2626',
          success: '#16A34A',
          star: '#D97706',
        };
  }

  if (accentTheme === 'amber') {
    return isDark
      ? {
          isDark: true,
          bgGradient: ['#0E0B08', '#1A140E', '#110D09'],
          background: '#0E0B08',
          surfaceFallback: 'rgba(38, 30, 22, 0.76)',
          surfaceBorder: 'rgba(251, 191, 36, 0.16)',
          glassTint: 'rgba(34, 26, 18, 0.42)',
          glassStrongTint: 'rgba(26, 20, 14, 0.68)',
          text: '#FEF9F2',
          textSecondary: '#C8B9A6',
          textMuted: '#8C7A65',
          accent: '#FBBF24',
          accentSoft: 'rgba(251, 191, 36, 0.16)',
          chordText: '#FCD34D',
          chordBg: 'rgba(251, 191, 36, 0.15)',
          chordBorder: 'rgba(252, 211, 77, 0.34)',
          tabBg: 'rgba(20, 15, 10, 0.68)',
          tabStringLabel: '#FBBF24',
          tabFretText: '#F5EFE6',
          danger: '#F87171',
          success: '#34D399',
          star: '#FBBF24',
        }
      : {
          isDark: false,
          bgGradient: ['#FBF6EE', '#FDFBF7', '#F6EFE4'],
          background: '#FBF6EE',
          surfaceFallback: 'rgba(255, 252, 247, 0.82)',
          surfaceBorder: 'rgba(120, 53, 15, 0.12)',
          glassTint: 'rgba(255, 252, 245, 0.52)',
          glassStrongTint: 'rgba(255, 252, 245, 0.78)',
          text: '#1F1811',
          textSecondary: '#6B5844',
          textMuted: '#9A8672',
          accent: '#B45309',
          accentSoft: 'rgba(180, 83, 9, 0.12)',
          chordText: '#92400E',
          chordBg: 'rgba(180, 83, 9, 0.11)',
          chordBorder: 'rgba(180, 83, 9, 0.28)',
          tabBg: 'rgba(255, 252, 247, 0.72)',
          tabStringLabel: '#B45309',
          tabFretText: '#2C2218',
          danger: '#DC2626',
          success: '#059669',
          star: '#D97706',
        };
  }

  if (accentTheme === 'emerald') {
    return isDark
      ? {
          isDark: true,
          bgGradient: ['#070D0B', '#0E1915', '#09110E'],
          background: '#070D0B',
          surfaceFallback: 'rgba(22, 36, 31, 0.76)',
          surfaceBorder: 'rgba(52, 211, 153, 0.15)',
          glassTint: 'rgba(18, 32, 27, 0.42)',
          glassStrongTint: 'rgba(14, 26, 22, 0.66)',
          text: '#F2FBF7',
          textSecondary: '#A8C4B8',
          textMuted: '#6D8C7F',
          accent: '#34D399',
          accentSoft: 'rgba(52, 211, 153, 0.16)',
          chordText: '#6EE7B7',
          chordBg: 'rgba(52, 211, 153, 0.15)',
          chordBorder: 'rgba(110, 231, 183, 0.32)',
          tabBg: 'rgba(10, 20, 16, 0.68)',
          tabStringLabel: '#6EE7B7',
          tabFretText: '#E8F5EF',
          danger: '#F87171',
          success: '#34D399',
          star: '#FBBF24',
        }
      : {
          isDark: false,
          bgGradient: ['#EFF8F4', '#F7FCF9', '#E9F5EF'],
          background: '#EFF8F4',
          surfaceFallback: 'rgba(255, 255, 255, 0.82)',
          surfaceBorder: 'rgba(6, 78, 59, 0.10)',
          glassTint: 'rgba(255, 255, 255, 0.50)',
          glassStrongTint: 'rgba(255, 255, 255, 0.76)',
          text: '#0F1F18',
          textSecondary: '#446356',
          textMuted: '#7A968A',
          accent: '#059669',
          accentSoft: 'rgba(5, 150, 105, 0.12)',
          chordText: '#047857',
          chordBg: 'rgba(5, 150, 105, 0.11)',
          chordBorder: 'rgba(5, 150, 105, 0.28)',
          tabBg: 'rgba(255, 255, 255, 0.70)',
          tabStringLabel: '#047857',
          tabFretText: '#1A2E25',
          danger: '#DC2626',
          success: '#059669',
          star: '#D97706',
        };
  }

  // Ocean (default blue)
  return isDark
    ? {
        isDark: true,
        bgGradient: ['#060913', '#0D1528', '#09101D'],
        background: '#080C17',
        surfaceFallback: 'rgba(28, 36, 56, 0.72)',
        surfaceBorder: 'rgba(255, 255, 255, 0.14)',
        glassTint: 'rgba(22, 30, 48, 0.35)',
        glassStrongTint: 'rgba(18, 25, 42, 0.58)',
        text: '#F5F7FF',
        textSecondary: '#B3BED6',
        textMuted: '#7382A1',
        accent: '#5AC8FA',
        accentSoft: 'rgba(90, 200, 250, 0.16)',
        chordText: '#7AD7FF',
        chordBg: 'rgba(90, 200, 250, 0.16)',
        chordBorder: 'rgba(122, 215, 255, 0.34)',
        tabBg: 'rgba(10, 15, 28, 0.62)',
        tabStringLabel: '#7AD7FF',
        tabFretText: '#E9EEF9',
        danger: '#FF6961',
        success: '#34D399',
        star: '#FBBF24',
      }
    : {
        isDark: false,
        bgGradient: ['#EAF1FB', '#F4F7FC', '#E6EEF9'],
        background: '#EFF4FB',
        surfaceFallback: 'rgba(255, 255, 255, 0.78)',
        surfaceBorder: 'rgba(15, 23, 42, 0.09)',
        glassTint: 'rgba(255, 255, 255, 0.45)',
        glassStrongTint: 'rgba(255, 255, 255, 0.72)',
        text: '#0F172A',
        textSecondary: '#475569',
        textMuted: '#8190A6',
        accent: '#007AFF',
        accentSoft: 'rgba(0, 122, 255, 0.12)',
        chordText: '#0062CC',
        chordBg: 'rgba(0, 122, 255, 0.11)',
        chordBorder: 'rgba(0, 122, 255, 0.28)',
        tabBg: 'rgba(255, 255, 255, 0.65)',
        tabStringLabel: '#0062CC',
        tabFretText: '#1E293B',
        danger: '#DC2626',
        success: '#059669',
        star: '#D97706',
      };
}

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  cycleMode: () => void;
  accentTheme: AccentThemeId;
  setAccentTheme: (accent: AccentThemeId) => void;
  theme: ThemePalette;
}

const MODE_STORAGE_KEY = 'fretglass.themeMode';
const ACCENT_STORAGE_KEY = 'fretglass.accentTheme';

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  setMode: () => {},
  cycleMode: () => {},
  accentTheme: 'monochrome',
  setAccentTheme: () => {},
  theme: buildPalette('monochrome', true),
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [accentTheme, setAccentThemeState] = useState<AccentThemeId>('ocean');

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(MODE_STORAGE_KEY),
      AsyncStorage.getItem(ACCENT_STORAGE_KEY),
    ])
      .then(([savedMode, savedAccent]) => {
        if (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system') {
          setModeState(savedMode);
        }
        if (
          savedAccent === 'ocean' ||
          savedAccent === 'monochrome' ||
          savedAccent === 'amber' ||
          savedAccent === 'emerald'
        ) {
          setAccentThemeState(savedAccent);
        }
      })
      .catch(() => {});
  }, []);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(MODE_STORAGE_KEY, next).catch(() => {});
  };

  const setAccentTheme = (next: AccentThemeId) => {
    setAccentThemeState(next);
    AsyncStorage.setItem(ACCENT_STORAGE_KEY, next).catch(() => {});
  };

  const cycleMode = () => {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(mode);
    setMode(order[(idx + 1) % order.length]);
  };

  const theme = useMemo(() => {
    const resolvedDark = mode === 'system' ? systemScheme !== 'light' : mode === 'dark';
    return buildPalette(accentTheme, resolvedDark);
  }, [mode, accentTheme, systemScheme]);

  return (
    <ThemeContext.Provider
      value={{ mode, setMode, cycleMode, accentTheme, setAccentTheme, theme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
