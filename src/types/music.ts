export type TabType = 'Chords' | 'Tabs' | 'Bass Tabs' | 'Ukulele Chords' | 'Other';

export interface ChordVoicing {
  /** 6-element array from low E (index 0) to high e (index 5): -1 = muted, 0 = open, >0 = fret number */
  frets: [number, number, number, number, number, number];
  /** Optional 6-element array of finger numbers (0 = none/open, 1-4 = index..pinky) */
  fingers?: [number, number, number, number, number, number];
  /** Starting fret shown at top of diagram (1 = nut) */
  baseFret: number;
  /** Optional barre definitions */
  barres?: Array<{ fret: number; fromString: number; toString: number }>;
}

export interface TabVersionSummary {
  id: string;
  songName: string;
  artistName: string;
  type: TabType;
  version: number;
  votes: number;
  rating: number;
  url: string;
  /** Optional embedded content for offline / sample / imported songs */
  localContent?: string;
  capo?: number;
  tuning?: string;
  difficulty?: string;
  tonality?: string;
}

export interface SongGroup {
  key: string;
  songName: string;
  artistName: string;
  /** Sorted descending by popularity/likes (votes * rating weight) so versions[0] is the default */
  versions: TabVersionSummary[];
  /** Quick reference to the highest-ranked default version */
  defaultVersion: TabVersionSummary;
  totalVotes: number;
  topRating: number;
}

export interface LoadedTab {
  summary: TabVersionSummary;
  content: string;
  capo?: number;
  tuning?: string;
  tuningName?: string;
  difficulty?: string;
  tonality?: string;
  /** Chord voicings extracted directly from Ultimate Guitar's applicature payload when available */
  applicature?: Record<string, ChordVoicing[]>;
}

export interface PositionedChord {
  chord: string;
  /** Character index in the lyric line where this chord sits */
  position: number;
}

export type ParsedBlock =
  | { kind: 'section'; title: string }
  | { kind: 'chordLyric'; chords: PositionedChord[]; lyric: string }
  | { kind: 'chordsOnly'; chords: string[] }
  | { kind: 'lyricOnly'; text: string }
  | { kind: 'tab'; lines: string[] }
  | { kind: 'blank' };
