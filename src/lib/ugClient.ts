import { ChordVoicing, LoadedTab, SongGroup, TabType, TabVersionSummary } from '../types/music';

const UG_SEARCH_URL = 'https://www.ultimate-guitar.com/search.php';

const BROWSER_HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

function decodeHtmlEntities(encoded: string): string {
  return encoded
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

/**
 * Extracts Ultimate Guitar's embedded `.js-store` JSON payload from an HTML response.
 */
function extractJsStore(html: string): any | null {
  const match = html.match(/class="js-store"\s+data-content="([^"]+)"/i);
  if (!match) return null;
  try {
    return JSON.parse(decodeHtmlEntities(match[1]));
  } catch {
    return null;
  }
}

function normalizeTabType(rawType?: string): TabType {
  if (!rawType) return 'Other';
  const lower = rawType.toLowerCase();
  if (lower === 'chords') return 'Chords';
  if (lower === 'tabs' || lower === 'tab') return 'Tabs';
  if (lower.includes('bass')) return 'Bass Tabs';
  if (lower.includes('ukulele')) return 'Ukulele Chords';
  return 'Other';
}

/**
 * Popularity/likes score used to automatically select the most popular / most liked
 * tab or chord version as the default when opening a song.
 */
export function computePopularityScore(v: Pick<TabVersionSummary, 'votes' | 'rating'>): number {
  const ratingBoost = v.rating > 0 ? v.rating / 5 : 0.7;
  return v.votes * ratingBoost + v.rating * 10;
}

/**
 * Groups flat tab versions by (songName, artistName) and sorts each song's versions
 * so `defaultVersion` is always the most popular / most liked tab or chord chart.
 */
export function groupSongsByPopularity(versions: TabVersionSummary[]): SongGroup[] {
  const map = new Map<string, TabVersionSummary[]>();

  for (const v of versions) {
    const key = `${v.artistName.toLowerCase().trim()}::${v.songName.toLowerCase().trim()}`;
    const existing = map.get(key) ?? [];
    existing.push(v);
    map.set(key, existing);
  }

  const groups: SongGroup[] = [];
  for (const [key, list] of map.entries()) {
    const sorted = [...list].sort((a, b) => computePopularityScore(b) - computePopularityScore(a));
    const defaultVersion = sorted[0];
    const totalVotes = sorted.reduce((acc, item) => acc + item.votes, 0);
    const topRating = Math.max(...sorted.map((item) => item.rating), 0);

    groups.push({
      key,
      songName: defaultVersion.songName,
      artistName: defaultVersion.artistName,
      versions: sorted,
      defaultVersion,
      totalVotes,
      topRating,
    });
  }

  return groups.sort((a, b) => b.totalVotes - a.totalVotes);
}

/**
 * Searches Ultimate Guitar for chords and tabs matching the query.
 * Filters out paid/pro/official interactive formats that aren't plain Chords/Tabs.
 */
export async function searchUltimateGuitar(query: string): Promise<SongGroup[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `${UG_SEARCH_URL}?search_type=title&value=${encodeURIComponent(trimmed)}`;
  const response = await fetch(url, { headers: BROWSER_HEADERS });
  if (!response.ok) {
    throw new Error(`Ultimate Guitar returned HTTP ${response.status}`);
  }

  const html = await response.text();
  const store = extractJsStore(html);
  const rawResults: any[] = store?.store?.page?.data?.results ?? [];

  const supported: TabVersionSummary[] = [];
  for (const item of rawResults) {
    // Skip marketing/official/guitar-pro items that don't have plain text chords or tabs
    if (item.marketing_type || !item.tab_url || !item.song_name) continue;
    const type = normalizeTabType(item.type);
    if (type !== 'Chords' && type !== 'Tabs') continue;

    supported.push({
      id: String(item.id ?? item.tab_url),
      songName: String(item.song_name),
      artistName: String(item.artist_name ?? 'Unknown Artist'),
      type,
      version: Number(item.version ?? 1),
      votes: Number(item.votes ?? 0),
      rating: Number(item.rating ?? 0),
      url: String(item.tab_url),
    });
  }

  return groupSongsByPopularity(supported);
}

/**
 * Converts Ultimate Guitar's applicature JSON (chord fingering data) into our ChordVoicing format.
 */
function parseApplicature(rawApplicature: any): Record<string, ChordVoicing[]> | undefined {
  if (!rawApplicature || typeof rawApplicature !== 'object') return undefined;
  const result: Record<string, ChordVoicing[]> = {};

  for (const [chordName, voicings] of Object.entries(rawApplicature)) {
    if (!Array.isArray(voicings)) continue;
    const parsed: ChordVoicing[] = [];

    for (const v of voicings as any[]) {
      if (!Array.isArray(v.frets) || v.frets.length !== 6) continue;
      // UG stores frets from high e -> low E in applicature, reverse to low E -> high e
      const frets = [...v.frets].reverse() as [number, number, number, number, number, number];
      const fingers =
        Array.isArray(v.fingers) && v.fingers.length === 6
          ? ([...v.fingers].reverse() as [number, number, number, number, number, number])
          : undefined;

      const positiveFrets = frets.filter((f) => f > 0);
      const minFret = positiveFrets.length > 0 ? Math.min(...positiveFrets) : 1;
      const maxFret = positiveFrets.length > 0 ? Math.max(...positiveFrets) : 1;
      const baseFret = maxFret <= 4 ? 1 : minFret;

      parsed.push({ frets, fingers, baseFret });
    }

    if (parsed.length > 0) {
      result[chordName] = parsed;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

const KNOWN_TUNINGS: Record<string, string> = {
  'E A D G B E': 'Standard',
  'D# G# C# F# A# D#': 'Half-Step Down',
  'Eb Ab Db Gb Bb Eb': 'Half-Step Down',
  'D G C F A D': 'Full-Step Down',
  'D A D G B E': 'Drop D',
  'C# G# C# F# A# D#': 'Drop C#',
  'Db Ab Db Gb Bb Eb': 'Drop Db',
  'C G C F A D': 'Drop C',
  'D A D G A D': 'DADGAD',
  'D G D G B D': 'Open G',
  'D A D F# A D': 'Open D',
  'E B E G# B E': 'Open E',
};

function parseCapo(rawMetaCapo: any, rawTabCapo: any, content: string): number | undefined {
  const candidates = [rawMetaCapo, rawTabCapo];
  for (const val of candidates) {
    if (typeof val === 'number' && val > 0) return val;
    if (typeof val === 'string') {
      const m = val.match(/(\d+)/);
      if (m && Number(m[1]) > 0) return Number(m[1]);
    }
  }

  // Fallback: inspect top header lines of tab text for "Capo 2" / "Capo: 3rd fret"
  const headerLines = content.split('\n').slice(0, 15).join('\n');
  const textMatch = headerLines.match(/\bcapo\b\s*(?:on|at|:)?\s*(?:fret\s*)?(\d{1,2})\b/i);
  if (textMatch) {
    const n = Number(textMatch[1]);
    if (n > 0 && n <= 12) return n;
  }

  return undefined;
}

function parseTuning(rawTuning: any): { tuning: string; tuningName: string } {
  let value = 'E A D G B E';
  let name = '';

  if (typeof rawTuning === 'string' && rawTuning.trim()) {
    value = rawTuning.trim();
  } else if (rawTuning && typeof rawTuning === 'object') {
    if (typeof rawTuning.value === 'string' && rawTuning.value.trim()) {
      value = rawTuning.value.trim();
    }
    if (typeof rawTuning.name === 'string' && rawTuning.name.trim()) {
      name = rawTuning.name.trim();
    }
  }

  const normalizedNotes = value.replace(/\s+/g, ' ').trim();
  if (!name) {
    name = KNOWN_TUNINGS[normalizedNotes] ?? 'Custom';
  }

  return { tuning: normalizedNotes, tuningName: name };
}

/**
 * Fetches and parses a specific Ultimate Guitar tab/chord page by summary or direct URL.
 */
export async function fetchUltimateGuitarTab(summary: TabVersionSummary): Promise<LoadedTab> {
  if (summary.localContent) {
    const parsedTuning = parseTuning(summary.tuning);
    return {
      summary,
      content: summary.localContent,
      capo: parseCapo(summary.capo, undefined, summary.localContent),
      tuning: parsedTuning.tuning,
      tuningName: parsedTuning.tuningName,
      difficulty: summary.difficulty,
      tonality: summary.tonality,
    };
  }

  const response = await fetch(summary.url, { headers: BROWSER_HEADERS });
  if (!response.ok) {
    throw new Error(`Could not load tab (HTTP ${response.status})`);
  }

  const html = await response.text();
  const store = extractJsStore(html);
  const tabData = store?.store?.page?.data;
  const content: string | undefined = tabData?.tab_view?.wiki_tab?.content;

  if (!content) {
    throw new Error('Could not extract tab content from Ultimate Guitar page.');
  }

  const meta = tabData?.tab_view?.meta ?? {};
  const tabInfo = tabData?.tab ?? {};
  const parsedTuning = parseTuning(meta.tuning);

  return {
    summary: {
      ...summary,
      songName: tabInfo.song_name ?? summary.songName,
      artistName: tabInfo.artist_name ?? summary.artistName,
      type: normalizeTabType(tabInfo.type ?? summary.type),
      votes: Number(tabInfo.votes ?? summary.votes),
      rating: Number(tabInfo.rating ?? summary.rating),
    },
    content,
    capo: parseCapo(meta.capo, tabInfo.capo, content),
    tuning: parsedTuning.tuning,
    tuningName: parsedTuning.tuningName,
    difficulty: meta.difficulty,
    tonality: tabInfo.tonality_name,
    applicature: parseApplicature(tabData?.tab_view?.applicature),
  };
}
