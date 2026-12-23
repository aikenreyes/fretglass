import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { GlassContainer, GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme/ThemeContext';

let glassSupportedCache: boolean | null = null;

function supportsNativeLiquidGlass(): boolean {
  if (glassSupportedCache !== null) return glassSupportedCache;
  try {
    glassSupportedCache = Platform.OS === 'ios' && isLiquidGlassAvailable();
  } catch {
    glassSupportedCache = false;
  }
  return glassSupportedCache;
}

interface LiquidSurfaceProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'regular' | 'clear';
  interactive?: boolean;
  strong?: boolean;
}

/**
 * Renders native Apple Liquid Glass (iOS 26+) via `expo-glass-effect`,
 * with an automatic frosted-blur fallback on older iOS versions or Android.
 */
export function LiquidSurface({
  children,
  style,
  variant = 'regular',
  interactive = false,
  strong = false,
}: LiquidSurfaceProps) {
  const { theme } = useTheme();
  const hasLiquidGlass = supportsNativeLiquidGlass();

  if (hasLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle={variant}
        isInteractive={interactive}
        colorScheme={theme.isDark ? 'dark' : 'light'}
        tintColor={strong ? theme.glassStrongTint : theme.glassTint}
        style={[
          styles.base,
          { borderColor: theme.surfaceBorder },
          style,
        ]}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        styles.base,
        styles.fallbackOuter,
        {
          backgroundColor: theme.surfaceFallback,
          borderColor: theme.surfaceBorder,
        },
        style,
      ]}
    >
      <BlurView
        intensity={theme.isDark ? 42 : 55}
        tint={theme.isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

interface LiquidGroupProps {
  children: React.ReactNode;
  spacing?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Groups adjacent LiquidSurface elements so they visually blend/morph on iOS 26+.
 */
export function LiquidGroup({ children, spacing = 10, style }: LiquidGroupProps) {
  if (supportsNativeLiquidGlass()) {
    return (
      <GlassContainer spacing={spacing} style={style}>
        {children}
      </GlassContainer>
    );
  }
  return <View style={style}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  fallbackOuter: {
    position: 'relative',
  },
});
