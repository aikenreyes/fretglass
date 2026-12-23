import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { SongGroup } from './src/types/music';
import { HomeScreen } from './src/screens/HomeScreen';
import { SongScreen } from './src/screens/SongScreen';

const SAVED_KEY = 'fretglass.savedSongs';

function MainApp() {
  const { theme } = useTheme();
  const [activeSong, setActiveSong] = useState<SongGroup | null>(null);
  const [savedSongs, setSavedSongs] = useState<SongGroup[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedSongs(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const isSongSaved = (songKey: string) => {
    return savedSongs.some((item) => item.key === songKey);
  };

  const handleToggleSave = (song: SongGroup) => {
    setSavedSongs((prev) => {
      const exists = prev.some((item) => item.key === song.key);
      const next = exists
        ? prev.filter((item) => item.key !== song.key)
        : [song, ...prev];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return (
    <LinearGradient colors={theme.bgGradient} style={styles.root}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      {activeSong ? (
        <SongScreen
          song={activeSong}
          isSaved={isSongSaved(activeSong.key)}
          onToggleSave={() => handleToggleSave(activeSong)}
          onBack={() => setActiveSong(null)}
        />
      ) : (
        <HomeScreen
          savedSongs={savedSongs}
          onSelectSong={(song) => setActiveSong(song)}
        />
      )}
    </LinearGradient>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
