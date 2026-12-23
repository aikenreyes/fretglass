import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LoadedTab, SongGroup, TabVersionSummary } from '../types/music';
import { fetchUltimateGuitarTab } from '../lib/ugClient';
import { extractUniqueChords, parseUGContent } from '../lib/ugParser';
import { transposeChord } from '../lib/chordDictionary';
import { useTheme } from '../theme/ThemeContext';
import { LiquidGroup, LiquidSurface } from '../components/LiquidSurface';
import { ChordSheet } from '../components/ChordSheet';
import { ChordModal } from '../components/ChordModal';
import { ThemeModal } from '../components/ThemeModal';

interface SongScreenProps {
  song: SongGroup;
  isSaved: boolean;
  onToggleSave: () => void;
  onBack: () => void;
}

function formatVotes(votes: number): string {
  if (votes >= 1000) return `${(votes / 1000).toFixed(1)}k`;
  return String(votes);
}

function formatFretOrdinal(fret: number): string {
  const mod100 = fret % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${fret}th fret`;
  switch (fret % 10) {
    case 1:
      return `${fret}st fret`;
    case 2:
      return `${fret}nd fret`;
    case 3:
      return `${fret}rd fret`;
    default:
      return `${fret}th fret`;
  }
}

export function SongScreen({ song, isSaved, onToggleSave, onBack }: SongScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  // Default to the most popular / most liked version automatically
  const [selectedVersion, setSelectedVersion] = useState<TabVersionSummary>(song.defaultVersion);
  const [loadedTab, setLoadedTab] = useState<LoadedTab | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [transpose, setTranspose] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [activeChord, setActiveChord] = useState<string | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showThemes, setShowThemes] = useState(false);

  const [autoScroll, setAutoScroll] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollYRef = useRef(0);

  useEffect(() => {
    setSelectedVersion(song.defaultVersion);
    setTranspose(0);
    setAutoScroll(false);
  }, [song]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchUltimateGuitarTab(selectedVersion)
      .then((tab) => {
        if (!cancelled) {
          setLoadedTab(tab);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Unable to load tab from Ultimate Guitar.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedVersion]);

  useEffect(() => {
    if (!autoScroll) return;
    const timer = setInterval(() => {
      scrollYRef.current += 1.4;
      scrollRef.current?.scrollTo({ y: scrollYRef.current, animated: false });
    }, 40);
    return () => clearInterval(timer);
  }, [autoScroll]);

  const parsedBlocks = useMemo(() => {
    if (!loadedTab?.content) return [];
    return parseUGContent(loadedTab.content);
  }, [loadedTab?.content]);

  const uniqueChords = useMemo(() => {
    return extractUniqueChords(parsedBlocks).map((c) => transposeChord(c, transpose));
  }, [parsedBlocks, transpose]);

  const title = loadedTab?.summary.songName ?? song.songName;
  const artist = loadedTab?.summary.artistName ?? song.artistName;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 6 }]}>
      {/* Floating Liquid Glass Top Bar */}
      <View style={styles.topBarWrap}>
        <LiquidGroup spacing={8} style={styles.topBarRow}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onBack();
            }}
          >
            <LiquidSurface interactive style={styles.iconCircle}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </LiquidSurface>
          </Pressable>

          <Pressable
            style={styles.titlePillWrap}
            onPress={() => {
              if (song.versions.length > 1) setShowVersions(true);
            }}
          >
            <LiquidSurface interactive={song.versions.length > 1} style={styles.titlePill}>
              <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>
                {title}
              </Text>
              <Text style={[styles.artistSub, { color: theme.textSecondary }]} numberOfLines={1}>
                {artist} · {selectedVersion.type}
                {selectedVersion.rating > 0 ? ` ★ ${selectedVersion.rating.toFixed(1)}` : ''}
                {song.versions.length > 1 ? ' ▾' : ''}
              </Text>
            </LiquidSurface>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onToggleSave();
            }}
          >
            <LiquidSurface interactive style={styles.iconCircle}>
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={19}
                color={isSaved ? theme.accent : theme.text}
              />
            </LiquidSurface>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowThemes(true);
            }}
          >
            <LiquidSurface interactive style={styles.iconCircle}>
              <Ionicons name="color-palette-outline" size={18} color={theme.text} />
            </LiquidSurface>
          </Pressable>
        </LiquidGroup>
      </View>

      {/* Main Content */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.statusText, { color: theme.textSecondary }]}>
            Loading most liked {selectedVersion.type.toLowerCase()}…
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <LiquidSurface style={styles.errorCard}>
            <Ionicons name="cloud-offline-outline" size={32} color={theme.accent} />
            <Text style={[styles.errorTitle, { color: theme.text }]}>Couldn't Load Tab</Text>
            <Text style={[styles.errorMsg, { color: theme.textSecondary }]}>{error}</Text>
            <Pressable
              onPress={() => setSelectedVersion({ ...selectedVersion })}
              style={[styles.retryBtn, { backgroundColor: theme.accentSoft }]}
            >
              <Text style={[styles.retryText, { color: theme.accent }]}>Try Again</Text>
            </Pressable>
          </LiquidSurface>
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          onScroll={(e) => {
            scrollYRef.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={32}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Guitar Setup Card: Capo & Tuning */}
          <LiquidSurface style={styles.setupCard}>
            <View style={styles.setupCol}>
              <Text style={[styles.setupLabel, { color: theme.textMuted }]}>CAPO</Text>
              <Text
                style={[
                  styles.setupValue,
                  { color: loadedTab?.capo ? theme.accent : theme.text },
                ]}
              >
                {loadedTab?.capo ? formatFretOrdinal(loadedTab.capo) : 'No capo'}
              </Text>
            </View>

            <View style={[styles.setupDivider, { backgroundColor: theme.surfaceBorder }]} />

            <View style={[styles.setupCol, styles.setupColWide]}>
              <Text style={[styles.setupLabel, { color: theme.textMuted }]}>TUNING</Text>
              <Text style={[styles.setupValue, { color: theme.text }]} numberOfLines={1}>
                {loadedTab?.tuningName ? `${loadedTab.tuningName} · ` : ''}
                {loadedTab?.tuning ?? 'E A D G B E'}
              </Text>
            </View>
          </LiquidSurface>

          {/* Extra Metadata Chips (Key & Difficulty) */}
          {loadedTab?.tonality || loadedTab?.difficulty ? (
            <View style={styles.metaChips}>
              {loadedTab?.tonality ? (
                <LiquidSurface style={styles.metaChip}>
                  <Text style={[styles.metaChipText, { color: theme.textSecondary }]}>
                    Key: {transposeChord(loadedTab.tonality, transpose)}
                  </Text>
                </LiquidSurface>
              ) : null}
              {loadedTab?.difficulty ? (
                <LiquidSurface style={styles.metaChip}>
                  <Text style={[styles.metaChipText, { color: theme.textSecondary }]}>
                    Difficulty: {loadedTab.difficulty}
                  </Text>
                </LiquidSurface>
              ) : null}
            </View>
          ) : null}

          {/* Quick Chord Strip (tap any chord to see diagram) */}
          {uniqueChords.length > 0 ? (
            <View style={styles.chordStripWrap}>
              <Text style={[styles.chordStripLabel, { color: theme.textMuted }]}>
                CHORDS IN SONG (TAP FOR DIAGRAM)
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chordStrip}>
                {uniqueChords.map((chord) => (
                  <Pressable
                    key={chord}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setActiveChord(chord);
                    }}
                  >
                    <LiquidSurface interactive style={styles.stripPill}>
                      <Text style={[styles.stripPillText, { color: theme.chordText }]}>{chord}</Text>
                    </LiquidSurface>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Chords over Lyrics & Number-Format Tabs */}
          <ChordSheet
            blocks={parsedBlocks}
            transpose={transpose}
            fontSize={fontSize}
            onPressChord={(c) => setActiveChord(c)}
          />
        </ScrollView>
      )}

      {/* Floating Liquid Glass Bottom Controls */}
      <View style={[styles.bottomDock, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <LiquidSurface strong style={styles.controlBar}>
          {/* Transpose */}
          <View style={styles.controlGroup}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setTranspose((t) => t - 1);
              }}
              hitSlop={8}
              style={styles.ctrlBtn}
            >
              <Ionicons name="remove" size={18} color={theme.text} />
            </Pressable>
            <Pressable onPress={() => setTranspose(0)}>
              <Text style={[styles.ctrlLabel, { color: transpose !== 0 ? theme.accent : theme.textSecondary }]}>
                {transpose === 0 ? 'Key' : transpose > 0 ? `+${transpose}` : `${transpose}`}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setTranspose((t) => t + 1);
              }}
              hitSlop={8}
              style={styles.ctrlBtn}
            >
              <Ionicons name="add" size={18} color={theme.text} />
            </Pressable>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.surfaceBorder }]} />

          {/* Font Size */}
          <View style={styles.controlGroup}>
            <Pressable
              onPress={() => setFontSize((s) => Math.max(12, s - 1))}
              hitSlop={8}
              style={styles.ctrlBtn}
            >
              <Text style={[styles.fontBtnText, { color: theme.text }]}>A-</Text>
            </Pressable>
            <Pressable
              onPress={() => setFontSize((s) => Math.min(24, s + 1))}
              hitSlop={8}
              style={styles.ctrlBtn}
            >
              <Text style={[styles.fontBtnText, { color: theme.text }]}>A+</Text>
            </Pressable>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.surfaceBorder }]} />

          {/* Auto Scroll */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              setAutoScroll((v) => !v);
            }}
            style={[
              styles.scrollToggle,
              autoScroll ? { backgroundColor: theme.accentSoft } : null,
            ]}
          >
            <Ionicons
              name={autoScroll ? 'pause' : 'play'}
              size={15}
              color={autoScroll ? theme.accent : theme.text}
            />
            <Text style={[styles.scrollToggleText, { color: autoScroll ? theme.accent : theme.text }]}>
              Scroll
            </Text>
          </Pressable>
        </LiquidSurface>
      </View>

      {/* Chord Diagram Modal */}
      <ChordModal
        chordName={activeChord}
        applicature={transpose === 0 ? loadedTab?.applicature : undefined}
        onClose={() => setActiveChord(null)}
      />

      {/* Version Switcher Modal */}
      <Modal
        visible={showVersions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVersions(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowVersions(false)}>
          <Pressable onPress={(e) => e.stopPropagation()} style={styles.versionSheetWrap}>
            <LiquidSurface strong style={styles.versionSheet}>
              <Text style={[styles.versionSheetTitle, { color: theme.text }]}>
                Versions ({song.versions.length})
              </Text>
              <Text style={[styles.versionSheetSub, { color: theme.textSecondary }]}>
                Sorted by most liked & highest rated
              </Text>
              <ScrollView style={{ maxHeight: 340 }}>
                {song.versions.map((ver, idx) => {
                  const isActive = ver.id === selectedVersion.id;
                  return (
                    <Pressable
                      key={ver.id}
                      onPress={() => {
                        setSelectedVersion(ver);
                        setShowVersions(false);
                      }}
                      style={[
                        styles.versionRow,
                        {
                          backgroundColor: isActive ? theme.accentSoft : 'transparent',
                          borderColor: theme.surfaceBorder,
                        },
                      ]}
                    >
                      <View>
                        <Text style={[styles.versionRowTitle, { color: theme.text }]}>
                          {ver.type} · v{ver.version} {idx === 0 ? ' (Most Liked)' : ''}
                        </Text>
                        <Text style={[styles.versionRowMeta, { color: theme.textSecondary }]}>
                          ★ {ver.rating.toFixed(1)} · {formatVotes(ver.votes)} likes
                        </Text>
                      </View>
                      {isActive ? (
                        <Ionicons name="checkmark-circle" size={20} color={theme.accent} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </LiquidSurface>
          </Pressable>
        </Pressable>
      </Modal>
      <ThemeModal visible={showThemes} onClose={() => setShowThemes(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBarWrap: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titlePillWrap: {
    flex: 1,
  },
  titlePill: {
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  songTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  artistSub: {
    fontSize: 12,
    marginTop: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  statusText: {
    fontSize: 14,
  },
  errorCard: {
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    maxWidth: 320,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  errorMsg: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  setupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    gap: 14,
  },
  setupCol: {
    gap: 2,
  },
  setupColWide: {
    flex: 1,
  },
  setupDivider: {
    width: 1,
    height: 28,
  },
  setupLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  setupValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  metaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  metaChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metaChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chordStripWrap: {
    marginBottom: 14,
  },
  chordStripLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  chordStrip: {
    gap: 8,
    paddingRight: 12,
  },
  stripPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  stripPillText: {
    fontSize: 14,
    fontWeight: '700',
  },
  bottomDock: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 0,
    alignItems: 'center',
  },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 10,
  },
  controlGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ctrlBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  ctrlLabel: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 28,
    textAlign: 'center',
  },
  fontBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 20,
  },
  scrollToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  scrollToggleText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  versionSheetWrap: {
    width: '100%',
    maxWidth: 360,
  },
  versionSheet: {
    borderRadius: 28,
    padding: 20,
  },
  versionSheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  versionSheetSub: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 14,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  versionRowTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  versionRowMeta: {
    fontSize: 12,
    marginTop: 2,
  },
});
