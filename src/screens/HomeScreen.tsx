import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SongGroup } from '../types/music';
import { searchUltimateGuitar } from '../lib/ugClient';
import { useTheme } from '../theme/ThemeContext';
import { LiquidGroup, LiquidSurface } from '../components/LiquidSurface';
import { ThemeModal } from '../components/ThemeModal';

interface HomeScreenProps {
  savedSongs: SongGroup[];
  onSelectSong: (song: SongGroup) => void;
}

function formatVotes(votes: number): string {
  if (votes >= 1000) return `${(votes / 1000).toFixed(1)}k`;
  return String(votes);
}

export function HomeScreen({ savedSongs, onSelectSong }: HomeScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SongGroup[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showThemes, setShowThemes] = useState(false);

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      setError(null);
      return;
    }

    Keyboard.dismiss();

    // Allow pasting a direct Ultimate Guitar tab URL
    if (/^https?:\/\/(tabs\.)?ultimate-guitar\.com\//i.test(trimmed)) {
      const directSong: SongGroup = {
        key: trimmed,
        songName: 'Ultimate Guitar Tab',
        artistName: 'Direct URL',
        totalVotes: 0,
        topRating: 0,
        defaultVersion: {
          id: trimmed,
          songName: 'Ultimate Guitar Tab',
          artistName: 'Direct URL',
          type: trimmed.includes('-tab') ? 'Tabs' : 'Chords',
          version: 1,
          votes: 0,
          rating: 0,
          url: trimmed,
        },
        versions: [
          {
            id: trimmed,
            songName: 'Ultimate Guitar Tab',
            artistName: 'Direct URL',
            type: trimmed.includes('-tab') ? 'Tabs' : 'Chords',
            version: 1,
            votes: 0,
            rating: 0,
            url: trimmed,
          },
        ],
      };
      onSelectSong(directSong);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const found = await searchUltimateGuitar(trimmed);
      setResults(found);
      if (found.length === 0) {
        setError('No Chords or Tabs found for that search.');
      }
    } catch (err: any) {
      setResults([]);
      setError(
        err?.message || 'Could not reach Ultimate Guitar. Check your connection or paste a tab URL.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults(null);
    setError(null);
  };

  const savedKeys = new Set(savedSongs.map((s) => s.key));
  const displayedSongs = results ?? savedSongs;

  const renderSongCard = ({ item }: { item: SongGroup }) => {
    const def = item.defaultVersion;
    const isTab = def.type === 'Tabs';

    return (
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onSelectSong(item);
        }}
        style={({ pressed }) => [
          styles.cardPressable,
          { transform: [{ scale: pressed ? 0.985 : 1 }] },
        ]}
      >
        <LiquidSurface interactive style={styles.songCard}>
          <View style={styles.songMain}>
            <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>
              {item.songName}
            </Text>
            <Text style={[styles.artistName, { color: theme.textSecondary }]} numberOfLines={1}>
              {item.artistName}
            </Text>

            <View style={styles.metaRow}>
              <View
                style={[
                  styles.typeBadge,
                  { backgroundColor: isTab ? 'rgba(168, 85, 247, 0.16)' : theme.accentSoft },
                ]}
              >
                <Text
                  style={[
                    styles.typeBadgeText,
                    { color: isTab ? '#C084FC' : theme.accent },
                  ]}
                >
                  {def.type}
                </Text>
              </View>

              {def.rating > 0 ? (
                <View style={styles.statChip}>
                  <Ionicons name="star" size={12} color={theme.star} />
                  <Text style={[styles.statText, { color: theme.textSecondary }]}>
                    {def.rating.toFixed(1)}
                  </Text>
                </View>
              ) : null}

              {def.votes > 0 ? (
                <View style={styles.statChip}>
                  <Ionicons name="heart" size={12} color={theme.textMuted} />
                  <Text style={[styles.statText, { color: theme.textMuted }]}>
                    {formatVotes(def.votes)}
                  </Text>
                </View>
              ) : null}

              {item.versions.length > 1 ? (
                <Text style={[styles.versionCount, { color: theme.textMuted }]}>
                  · {item.versions.length} versions
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.cardRight}>
            {savedKeys.has(item.key) ? (
              <Ionicons name="bookmark" size={16} color={theme.accent} />
            ) : null}
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </View>
        </LiquidSurface>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.brand, { color: theme.text }]}>Aiken Guitar</Text>
          <Text style={[styles.tagline, { color: theme.textSecondary }]}>
            Chords & Tabs
          </Text>
        </View>

        <LiquidGroup>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowThemes(true);
            }}
          >
            <LiquidSurface interactive style={styles.themePill}>
              <Ionicons name="color-palette-outline" size={16} color={theme.accent} />
              <Text style={[styles.themePillText, { color: theme.text }]}>Themes</Text>
            </LiquidSurface>
          </Pressable>
        </LiquidGroup>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <LiquidSurface strong style={styles.searchBar}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            placeholder="Search Ultimate Guitar or paste URL..."
            placeholderTextColor={theme.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {query.length > 0 ? (
            <Pressable onPress={clearSearch} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleSearch}
            style={[styles.searchGoBtn, { backgroundColor: theme.accentSoft }]}
          >
            <Ionicons name="arrow-forward" size={16} color={theme.accent} />
          </Pressable>
        </LiquidSurface>
      </View>

      {error ? (
        <View style={styles.bannerWrap}>
          <LiquidSurface style={styles.errorBanner}>
            <Ionicons name="information-circle-outline" size={16} color={theme.accent} />
            <Text style={[styles.errorText, { color: theme.textSecondary }]}>{error}</Text>
          </LiquidSurface>
        </View>
      ) : null}

      {/* Section Heading */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          {results !== null
            ? `SEARCH RESULTS (${results.length})`
            : `SAVED SONGS (${savedSongs.length})`}
        </Text>
        {results !== null ? (
          <Pressable onPress={clearSearch}>
            <Text style={[styles.clearLink, { color: theme.accent }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.loaderText, { color: theme.textSecondary }]}>
            Searching Ultimate Guitar…
          </Text>
        </View>
      ) : displayedSongs.length === 0 ? (
        <View style={styles.emptyWrap}>
          <LiquidSurface style={styles.emptyCard}>
            <Ionicons
              name={results !== null ? 'search-outline' : 'bookmark-outline'}
              size={30}
              color={theme.accent}
            />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {results !== null ? 'No Results' : 'No Saved Songs Yet'}
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              {results !== null
                ? 'Try another song or artist name, or paste an Ultimate Guitar URL.'
                : 'Search for a song above and tap the bookmark button to save it here.'}
            </Text>
          </LiquidSurface>
        </View>
      ) : (
        <FlatList
          data={displayedSongs}
          keyExtractor={(item) => item.key}
          renderItem={renderSongCard}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 28 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
      <ThemeModal visible={showThemes} onClose={() => setShowThemes(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  tagline: {
    fontSize: 13,
    marginTop: 2,
  },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  themePillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  searchWrap: {
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 22,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 4,
  },
  searchGoBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  clearLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loaderText: {
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  cardPressable: {
    width: '100%',
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  songMain: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  artistName: {
    fontSize: 14,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 9,
  },
  typeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
  },
  versionCount: {
    fontSize: 12,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyWrap: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  emptyCard: {
    borderRadius: 24,
    padding: 26,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 4,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
