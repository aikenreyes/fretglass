import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ParsedBlock, PositionedChord } from '../types/music';
import { transposeChord } from '../lib/chordDictionary';
import { useTheme } from '../theme/ThemeContext';
import { LiquidSurface } from './LiquidSurface';

interface ChordSheetProps {
  blocks: ParsedBlock[];
  transpose: number;
  fontSize: number;
  onPressChord: (chord: string) => void;
}

const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

interface AlignedSegment {
  chord?: string;
  lyric: string;
}

/**
 * Splits a lyric line into segments so each chord sits directly above its respective lyric text.
 */
function buildAlignedSegments(
  chords: PositionedChord[],
  lyric: string,
  transpose: number
): AlignedSegment[] {
  const sorted = [...chords].sort((a, b) => a.position - b.position);
  const segments: AlignedSegment[] = [];

  let cursor = 0;
  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    const nextPos = i + 1 < sorted.length ? sorted[i + 1].position : Math.max(lyric.length, current.position);
    const startPos = Math.min(current.position, lyric.length);

    // Leading lyric text before the first chord
    if (i === 0 && startPos > 0) {
      segments.push({ lyric: lyric.slice(0, startPos) });
      cursor = startPos;
    }

    const endPos = Math.min(Math.max(nextPos, cursor), lyric.length);
    const slice = lyric.slice(cursor, endPos);
    cursor = endPos;

    segments.push({
      chord: transposeChord(current.chord, transpose),
      lyric: slice.length > 0 ? slice : '   ',
    });
  }

  if (cursor < lyric.length) {
    segments.push({ lyric: lyric.slice(cursor) });
  }

  return segments;
}

function ChordPill({
  chord,
  fontSize,
  onPress,
}: {
  chord: string;
  fontSize: number;
  onPress: (c: string) => void;
}) {
  const { theme } = useTheme();

  const handlePress = () => {
    Haptics.selectionAsync().catch(() => {});
    onPress(chord);
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.chordPill,
        {
          backgroundColor: theme.chordBg,
          borderColor: theme.chordBorder,
          opacity: pressed ? 0.65 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.chordText,
          {
            color: theme.chordText,
            fontSize: Math.max(12, fontSize - 1),
          },
        ]}
      >
        {chord}
      </Text>
    </Pressable>
  );
}

function TabBlock({ lines, fontSize }: { lines: string[]; fontSize: number }) {
  const { theme } = useTheme();
  const tabFontSize = Math.max(11, fontSize - 3);

  return (
    <LiquidSurface style={[styles.tabCard, { backgroundColor: theme.tabBg }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tabInner}>
          {lines.map((line, idx) => {
            const pipeIdx = line.indexOf('|');
            const hasStringPrefix = pipeIdx > 0 && pipeIdx <= 3;
            const prefix = hasStringPrefix ? line.slice(0, pipeIdx) : '';
            const rest = hasStringPrefix ? line.slice(pipeIdx) : line;

            return (
              <Text
                key={idx}
                style={[
                  styles.tabLine,
                  {
                    fontSize: tabFontSize,
                    lineHeight: tabFontSize * 1.45,
                    color: theme.tabFretText,
                  },
                ]}
              >
                {hasStringPrefix ? (
                  <Text style={{ color: theme.tabStringLabel, fontWeight: '700' }}>
                    {prefix}
                  </Text>
                ) : null}
                {rest}
              </Text>
            );
          })}
        </View>
      </ScrollView>
    </LiquidSurface>
  );
}

export function ChordSheet({ blocks, transpose, fontSize, onPressChord }: ChordSheetProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        if (block.kind === 'blank') {
          return <View key={index} style={styles.blank} />;
        }

        if (block.kind === 'section') {
          return (
            <View key={index} style={styles.sectionWrap}>
              <Text style={[styles.sectionText, { color: theme.accent }]}>
                {block.title.toUpperCase()}
              </Text>
            </View>
          );
        }

        if (block.kind === 'tab') {
          return <TabBlock key={index} lines={block.lines} fontSize={fontSize} />;
        }

        if (block.kind === 'chordsOnly') {
          return (
            <View key={index} style={styles.chordsOnlyRow}>
              {block.chords.map((rawChord, cIdx) => {
                const transposed = transposeChord(rawChord, transpose);
                return (
                  <View key={cIdx} style={styles.chordsOnlyItem}>
                    <ChordPill chord={transposed} fontSize={fontSize} onPress={onPressChord} />
                  </View>
                );
              })}
            </View>
          );
        }

        if (block.kind === 'chordLyric') {
          const segments = buildAlignedSegments(block.chords, block.lyric, transpose);
          return (
            <View key={index} style={styles.chordLyricRow}>
              {segments.map((seg, sIdx) => (
                <View key={sIdx} style={styles.segmentCol}>
                  <View style={styles.chordSlot}>
                    {seg.chord ? (
                      <ChordPill chord={seg.chord} fontSize={fontSize} onPress={onPressChord} />
                    ) : (
                      <Text style={{ fontSize: Math.max(12, fontSize - 1) }}> </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.lyricText,
                      {
                        color: theme.text,
                        fontSize,
                        lineHeight: fontSize * 1.38,
                      },
                    ]}
                  >
                    {seg.lyric}
                  </Text>
                </View>
              ))}
            </View>
          );
        }

        return (
          <Text
            key={index}
            style={[
              styles.lyricOnly,
              {
                color: theme.text,
                fontSize,
                lineHeight: fontSize * 1.45,
              },
            ]}
          >
            {block.text}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 140,
  },
  blank: {
    height: 14,
  },
  sectionWrap: {
    marginTop: 18,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  chordsOnlyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 6,
  },
  chordsOnlyItem: {
    marginRight: 2,
  },
  chordLyricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  segmentCol: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  chordSlot: {
    minHeight: 24,
    justifyContent: 'flex-end',
    marginBottom: 2,
    paddingRight: 4,
  },
  chordPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chordText: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  lyricText: {
    fontWeight: '400',
  },
  lyricOnly: {
    marginBottom: 4,
  },
  tabCard: {
    borderRadius: 18,
    marginVertical: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  tabInner: {
    paddingRight: 12,
  },
  tabLine: {
    fontFamily: MONO_FONT,
    letterSpacing: 0.2,
  },
});
