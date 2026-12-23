import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ChordVoicing } from '../types/music';
import { lookupChordVoicings } from '../lib/chordDictionary';
import { useTheme } from '../theme/ThemeContext';
import { LiquidSurface } from './LiquidSurface';
import { ChordDiagram } from './ChordDiagram';

interface ChordModalProps {
  chordName: string | null;
  applicature?: Record<string, ChordVoicing[]>;
  onClose: () => void;
}

function describeVoicing(voicing: ChordVoicing): string {
  const isBarre = Boolean(voicing.barres && voicing.barres.length > 0);
  const hasOpen = voicing.frets.some((f) => f === 0);
  if (voicing.baseFret === 1 && hasOpen && !isBarre) {
    return 'Open';
  }
  const fretNum = voicing.barres?.[0]?.fret ?? voicing.baseFret;
  return isBarre ? `${fretNum}fr · Barre` : `${fretNum}fr`;
}

export function ChordModal({ chordName, applicature, onClose }: ChordModalProps) {
  const { theme } = useTheme();
  const [voicingIndex, setVoicingIndex] = useState(0);

  useEffect(() => {
    setVoicingIndex(0);
  }, [chordName]);

  if (!chordName) return null;

  const voicings = lookupChordVoicings(chordName, applicature);
  const current = voicings[voicingIndex] ?? voicings[0];

  const selectIndex = (idx: number) => {
    Haptics.selectionAsync().catch(() => {});
    setVoicingIndex(idx);
  };

  const handlePrev = () => {
    selectIndex((voicingIndex - 1 + voicings.length) % voicings.length);
  };

  const handleNext = () => {
    selectIndex((voicingIndex + 1) % voicings.length);
  };

  return (
    <Modal
      visible={Boolean(chordName)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
          <LiquidSurface strong style={styles.card}>
            <View style={styles.header}>
              <View>
                <Text style={[styles.chordTitle, { color: theme.text }]}>{chordName}</Text>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                  {current
                    ? `${voicingIndex + 1} of ${voicings.length} · ${describeVoicing(current)}`
                    : 'Diagram unavailable'}
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                hitSlop={12}
                style={[styles.closeBtn, { backgroundColor: theme.accentSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            {current ? (
              <View style={styles.diagramRow}>
                {voicings.length > 1 ? (
                  <Pressable onPress={handlePrev} hitSlop={10} style={styles.navBtn}>
                    <Ionicons name="chevron-back" size={24} color={theme.textSecondary} />
                  </Pressable>
                ) : (
                  <View style={styles.navSpacer} />
                )}

                <ChordDiagram voicing={current} />

                {voicings.length > 1 ? (
                  <Pressable onPress={handleNext} hitSlop={10} style={styles.navBtn}>
                    <Ionicons name="chevron-forward" size={24} color={theme.textSecondary} />
                  </Pressable>
                ) : (
                  <View style={styles.navSpacer} />
                )}
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No fingering diagram found for "{chordName}".
                </Text>
              </View>
            )}

            {voicings.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.voicingPills}
              >
                {voicings.map((v, idx) => {
                  const active = idx === voicingIndex;
                  return (
                    <Pressable
                      key={`${v.frets.join('-')}-${idx}`}
                      onPress={() => selectIndex(idx)}
                      style={[
                        styles.voicingPill,
                        {
                          backgroundColor: active ? theme.accent : theme.accentSoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.voicingPillText,
                          {
                            color: active
                              ? theme.isDark
                                ? '#06101F'
                                : '#FFFFFF'
                              : theme.text,
                          },
                        ]}
                      >
                        {describeVoicing(v)}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            {current ? (
              <View style={styles.fretSummary}>
                <Text style={[styles.fretSummaryText, { color: theme.textMuted }]}>
                  Frets: {current.frets.map((f) => (f < 0 ? 'x' : String(f))).join(' ')}
                </Text>
              </View>
            ) : null}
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
    marginBottom: 10,
  },
  chordTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diagramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtn: {
    padding: 8,
  },
  navSpacer: {
    width: 24,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  voicingPills: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    paddingBottom: 4,
  },
  voicingPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  voicingPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fretSummary: {
    marginTop: 8,
    alignItems: 'center',
  },
  fretSummaryText: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1.5,
  },
});
