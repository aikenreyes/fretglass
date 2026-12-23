import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME_PRESETS, ThemeMode, useTheme } from '../theme/ThemeContext';
import { LiquidSurface } from './LiquidSurface';

interface ThemeModalProps {
  visible: boolean;
  onClose: () => void;
}

const APPEARANCE_OPTIONS: Array<{ id: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { id: 'system', label: 'Auto', icon: 'contrast-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function ThemeModal({ visible, onClose }: ThemeModalProps) {
  const { mode, setMode, accentTheme, setAccentTheme, theme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
          <LiquidSurface strong style={styles.card}>
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>Themes</Text>
              <Pressable
                onPress={onClose}
                hitSlop={12}
                style={[styles.closeBtn, { backgroundColor: theme.accentSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            {/* Appearance Mode */}
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>APPEARANCE</Text>
            <View style={styles.modeRow}>
              {APPEARANCE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setMode(opt.id);
                    }}
                    style={[
                      styles.modePill,
                      {
                        backgroundColor: active ? theme.accent : theme.accentSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={16}
                      color={active ? (theme.isDark ? '#09090B' : '#FFFFFF') : theme.text}
                    />
                    <Text
                      style={[
                        styles.modeLabel,
                        {
                          color: active ? (theme.isDark ? '#09090B' : '#FFFFFF') : theme.text,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Color Themes */}
            <Text style={[styles.sectionLabel, { color: theme.textMuted, marginTop: 18 }]}>
              COLOR THEME
            </Text>
            <View style={styles.presetList}>
              {THEME_PRESETS.map((preset) => {
                const active = accentTheme === preset.id;
                const swatch = theme.isDark ? preset.swatchDark : preset.swatchLight;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setAccentTheme(preset.id);
                    }}
                    style={[
                      styles.presetRow,
                      {
                        backgroundColor: active ? theme.accentSoft : 'transparent',
                        borderColor: active ? theme.accent : theme.surfaceBorder,
                      },
                    ]}
                  >
                    <View style={styles.presetLeft}>
                      <View
                        style={[
                          styles.swatch,
                          {
                            backgroundColor: swatch,
                            borderColor: theme.surfaceBorder,
                          },
                        ]}
                      />
                      <View>
                        <Text style={[styles.presetName, { color: theme.text }]}>
                          {preset.name}
                        </Text>
                        <Text style={[styles.presetSub, { color: theme.textSecondary }]}>
                          {preset.subtitle}
                        </Text>
                      </View>
                    </View>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={20} color={theme.accent} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </LiquidSurface>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheetWrap: {
    width: '100%',
    maxWidth: 360,
  },
  card: {
    borderRadius: 30,
    padding: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 14,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  presetList: {
    gap: 8,
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  presetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  swatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
  presetName: {
    fontSize: 15,
    fontWeight: '700',
  },
  presetSub: {
    fontSize: 12,
    marginTop: 1,
  },
});
