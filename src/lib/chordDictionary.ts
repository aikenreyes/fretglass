import { ChordVoicing } from '../types/music';

const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const ENHARMONIC_TO_SHARP: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
  Cb: 'B',
  Fb: 'E',
  'E#': 'F',
  'B#': 'C',
};

interface MovableTemplate {
  /** Semitone index (0=C .. 11=B) of this template when shift === 0 */
  baseRoot: number;
  /** 6-string fret offsets from low E (0) to high e (5); -1 = muted */
  frets: [number, number, number, number, number, number];
  /** Finger numbers when open (shift === 0) */
  openFingers?: [number, number, number, number, number, number];
  /** Finger numbers when shifted / barred (shift > 0) */
  barreFingers?: [number, number, number, number, number, number];
  /** Barre definition when shifted (fromString/toString are 1=high e .. 6=low E) */
  barreWhenShifted?: { fretOffset: number; fromString: number; toString: number };
  /** Barre definition even at shift === 0 (e.g. partial barre like Dm7) */
  barreAlways?: { fretOffset: number; fromString: number; toString: number };
  /** If true, only usable at shift === 0 (open strings that don't translate to a comfortable barre) */
  openOnly?: boolean;
}

/**
 * CAGED + standard guitar voicing templates for every common chord quality.
 * Transposing these across frets 0..12 produces all standard open & barre voicings
 * matching Ultimate Guitar's chord library.
 */
const QUALITY_TEMPLATES: Record<string, MovableTemplate[]> = {
  '': [
    // E-shape (open E, F barre, G barre 3fr, A barre 5fr, ...)
    {
      baseRoot: 4,
      frets: [0, 2, 2, 1, 0, 0],
      openFingers: [0, 2, 3, 1, 0, 0],
      barreFingers: [1, 3, 4, 2, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // A-shape (open A, Bb barre 1fr, B barre 2fr, C barre 3fr, ...)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, 2, 0],
      openFingers: [0, 0, 1, 2, 3, 0],
      barreFingers: [0, 1, 2, 3, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // C-shape (open C, D barre 2fr, E barre 4fr, ...)
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 0, 1, 0],
      openFingers: [0, 3, 2, 0, 1, 0],
      barreFingers: [0, 4, 3, 1, 2, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 3 },
    },
    // D-shape (open D, E 2fr, F 3fr, G 5fr, ...)
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 3, 2],
      openFingers: [0, 0, 0, 1, 3, 2],
      barreFingers: [0, 0, 1, 2, 4, 3],
    },
    // F-shape 4-string (D-string root, barre strings 1-2)
    {
      baseRoot: 5,
      frets: [-1, -1, 3, 2, 1, 1],
      openFingers: [0, 0, 3, 2, 1, 1],
      barreFingers: [0, 0, 3, 2, 1, 1],
      barreAlways: { fretOffset: 1, fromString: 1, toString: 2 },
    },
    // G-shape (open G voicings)
    {
      baseRoot: 7,
      frets: [3, 2, 0, 0, 0, 3],
      openFingers: [2, 1, 0, 0, 0, 3],
      openOnly: true,
    },
    {
      baseRoot: 7,
      frets: [3, 2, 0, 0, 3, 3],
      openFingers: [2, 1, 0, 0, 3, 4],
      openOnly: true,
    },
  ],

  m: [
    // Em-shape (open Em, Fm 1fr, F#m 2fr, Gm 3fr, Am 5fr, ...)
    {
      baseRoot: 4,
      frets: [0, 2, 2, 0, 0, 0],
      openFingers: [0, 2, 3, 0, 0, 0],
      barreFingers: [1, 3, 4, 1, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // Am-shape (open Am, Bbm 1fr, Bm 2fr, Cm 3fr, Dm 5fr, ...)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, 1, 0],
      openFingers: [0, 0, 2, 3, 1, 0],
      barreFingers: [0, 1, 3, 4, 2, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // Dm-shape (open Dm, Em 2fr, Fm 3fr, Gm 5fr, ...)
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 3, 1],
      openFingers: [0, 0, 0, 2, 3, 1],
      barreFingers: [0, 0, 1, 3, 4, 2],
    },
    // 4-string Fm-shape (root on D string, barre strings 1-3)
    {
      baseRoot: 5,
      frets: [-1, -1, 3, 1, 1, 1],
      openFingers: [0, 0, 3, 1, 1, 1],
      barreFingers: [0, 0, 3, 1, 1, 1],
      barreAlways: { fretOffset: 1, fromString: 1, toString: 3 },
    },
    // Cm-shape movable (4-string)
    {
      baseRoot: 0,
      frets: [-1, 3, 1, 0, 1, -1],
      openFingers: [0, 4, 2, 0, 1, 0],
      barreFingers: [0, 4, 2, 1, 3, 0],
    },
  ],

  '7': [
    // E7-shape (full barre)
    {
      baseRoot: 4,
      frets: [0, 2, 0, 1, 0, 0],
      openFingers: [0, 2, 0, 1, 0, 0],
      barreFingers: [1, 3, 1, 2, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // E7-shape with pinky on B string
    {
      baseRoot: 4,
      frets: [0, 2, 0, 1, 3, 0],
      openFingers: [0, 2, 0, 1, 4, 0],
      barreFingers: [1, 3, 1, 2, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // A7-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 0, 2, 0],
      openFingers: [0, 0, 2, 0, 3, 0],
      barreFingers: [0, 1, 3, 1, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // C7-shape (movable 4-string)
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 3, 1, -1],
      openFingers: [0, 3, 2, 4, 1, 0],
      barreFingers: [0, 3, 2, 4, 1, 0],
    },
    // D7-shape
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 1, 2],
      openFingers: [0, 0, 0, 2, 1, 3],
      barreFingers: [0, 0, 1, 3, 2, 4],
    },
    // Open G7 & B7
    {
      baseRoot: 7,
      frets: [3, 2, 0, 0, 0, 1],
      openFingers: [3, 2, 0, 0, 0, 1],
      openOnly: true,
    },
    {
      baseRoot: 11,
      frets: [-1, 2, 1, 2, 0, 2],
      openFingers: [0, 2, 1, 3, 0, 4],
      openOnly: true,
    },
  ],

  maj7: [
    // Amaj7-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 1, 2, 0],
      openFingers: [0, 0, 2, 1, 3, 0],
      barreFingers: [0, 1, 3, 2, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // Emaj7 jazz movable shape (root on low E)
    {
      baseRoot: 4,
      frets: [0, -1, 1, 1, 0, -1],
      openFingers: [0, 0, 1, 2, 0, 0],
      barreFingers: [1, 0, 3, 4, 2, 0],
    },
    // Dmaj7-shape (barre strings 1-3)
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 2, 2],
      openFingers: [0, 0, 0, 1, 1, 1],
      barreFingers: [0, 0, 1, 3, 3, 3],
      barreAlways: { fretOffset: 2, fromString: 1, toString: 3 },
    },
    // Cmaj7-shape (open + movable 4-string)
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 0, 0, 0],
      openFingers: [0, 3, 2, 0, 0, 0],
      openOnly: true,
    },
    {
      baseRoot: 5,
      frets: [-1, -1, 3, 2, 1, 0],
      openFingers: [0, 0, 3, 2, 1, 0],
      openOnly: true,
    },
    {
      baseRoot: 7,
      frets: [3, 2, 0, 0, 0, 2],
      openFingers: [2, 1, 0, 0, 0, 3],
      openOnly: true,
    },
  ],

  m7: [
    // Em7-shape (6-string barre)
    {
      baseRoot: 4,
      frets: [0, 2, 0, 0, 0, 0],
      openFingers: [0, 2, 0, 0, 0, 0],
      barreFingers: [1, 3, 1, 1, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // Em7-shape with pinky on B string
    {
      baseRoot: 4,
      frets: [0, 2, 0, 0, 3, 0],
      openFingers: [0, 2, 0, 0, 4, 0],
      barreFingers: [1, 3, 1, 1, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // Am7-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 0, 1, 0],
      openFingers: [0, 0, 2, 0, 1, 0],
      barreFingers: [0, 1, 3, 1, 2, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // Dm7-shape (barre strings 1-2)
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 1, 1],
      openFingers: [0, 0, 0, 2, 1, 1],
      barreFingers: [0, 0, 1, 3, 2, 2],
      barreAlways: { fretOffset: 1, fromString: 1, toString: 2 },
    },
    // Jazz shell m7 (root on low E)
    {
      baseRoot: 4,
      frets: [0, -1, 0, 0, 0, -1],
      barreFingers: [2, 0, 3, 3, 3, 0],
      barreWhenShifted: { fretOffset: 0, fromString: 2, toString: 4 },
    },
    // Wonderwall open Em7
    {
      baseRoot: 4,
      frets: [0, 2, 2, 0, 3, 3],
      openFingers: [0, 1, 2, 0, 3, 4],
      openOnly: true,
    },
  ],

  sus4: [
    // Esus4-shape (6-string barre)
    {
      baseRoot: 4,
      frets: [0, 2, 2, 2, 0, 0],
      openFingers: [0, 2, 3, 4, 0, 0],
      barreFingers: [1, 2, 3, 4, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // Asus4-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, 3, 0],
      openFingers: [0, 0, 1, 2, 3, 0],
      barreFingers: [0, 1, 2, 3, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // Dsus4-shape
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 3, 3],
      openFingers: [0, 0, 0, 1, 3, 4],
      barreFingers: [0, 0, 1, 2, 3, 4],
    },
  ],

  sus2: [
    // Asus2-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, 0, 0],
      openFingers: [0, 0, 2, 3, 0, 0],
      barreFingers: [0, 1, 3, 4, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // Dsus2-shape
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 3, 0],
      openFingers: [0, 0, 0, 1, 3, 0],
      barreFingers: [0, 0, 1, 3, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 4 },
    },
    // Open Csus2
    {
      baseRoot: 0,
      frets: [-1, 3, 0, 0, 1, 3],
      openFingers: [0, 2, 0, 0, 1, 3],
      openOnly: true,
    },
  ],

  '7sus4': [
    // A7sus4-shape (5-string barre)
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 0, 3, 0],
      openFingers: [0, 0, 2, 0, 3, 0],
      barreFingers: [0, 1, 3, 1, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 5 },
    },
    // E7sus4-shape (6-string barre)
    {
      baseRoot: 4,
      frets: [0, 2, 0, 2, 0, 0],
      openFingers: [0, 2, 0, 3, 0, 0],
      barreFingers: [1, 3, 1, 4, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
    // Wonderwall open A7sus4
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 0, 3, 3],
      openFingers: [0, 0, 1, 0, 2, 3],
      openOnly: true,
    },
  ],

  add9: [
    // Cadd9 open
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 0, 3, 3],
      openFingers: [0, 2, 1, 0, 3, 4],
      openOnly: true,
    },
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 0, 3, 0],
      openFingers: [0, 2, 1, 0, 3, 0],
      openOnly: true,
    },
    // C-shape add9 movable
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 0, 3, -1],
      openFingers: [0, 2, 1, 0, 3, 0],
      barreFingers: [0, 3, 2, 1, 4, 0],
    },
    // E-shape add9 movable
    {
      baseRoot: 4,
      frets: [0, 2, 4, 1, 0, 0],
      openFingers: [0, 2, 4, 1, 0, 0],
      barreFingers: [1, 2, 4, 1, 1, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
  ],

  '5': [
    // Low-E power chord
    {
      baseRoot: 4,
      frets: [0, 2, 2, -1, -1, -1],
      openFingers: [0, 1, 2, 0, 0, 0],
      barreFingers: [1, 3, 4, 0, 0, 0],
    },
    // A-string power chord
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, -1, -1],
      openFingers: [0, 0, 1, 2, 0, 0],
      barreFingers: [0, 1, 3, 4, 0, 0],
    },
    // D-string power chord
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 2, 3, -1],
      openFingers: [0, 0, 0, 1, 3, 0],
      barreFingers: [0, 0, 1, 3, 4, 0],
    },
  ],

  dim: [
    {
      baseRoot: 0,
      frets: [-1, 3, 4, 2, 4, -1],
      barreFingers: [0, 2, 3, 1, 4, 0],
    },
    {
      baseRoot: 4,
      frets: [0, 1, 2, 0, -1, -1],
      barreFingers: [1, 2, 4, 1, 0, 0],
    },
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 1, 3, 1],
      barreFingers: [0, 0, 1, 2, 4, 3],
    },
  ],

  dim7: [
    {
      baseRoot: 0,
      frets: [-1, 3, 4, 2, 4, -1],
      barreFingers: [0, 2, 3, 1, 4, 0],
    },
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 1, 0, 1],
      openFingers: [0, 0, 0, 1, 0, 2],
      barreFingers: [0, 0, 1, 3, 2, 4],
    },
  ],

  aug: [
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 1, 1, -1],
      barreFingers: [0, 4, 3, 1, 1, 0],
      barreAlways: { fretOffset: 1, fromString: 2, toString: 3 },
    },
    {
      baseRoot: 4,
      frets: [0, 3, 2, 1, 1, 0],
      openFingers: [0, 4, 3, 1, 2, 0],
      openOnly: true,
    },
    {
      baseRoot: 2,
      frets: [-1, -1, 0, 3, 3, 2],
      barreFingers: [0, 0, 1, 3, 4, 2],
    },
  ],

  '6': [
    {
      baseRoot: 9,
      frets: [-1, 0, 2, 2, 2, 2],
      openFingers: [0, 0, 1, 1, 1, 1],
      barreFingers: [0, 1, 3, 3, 3, 3],
      barreAlways: { fretOffset: 2, fromString: 1, toString: 4 },
    },
    {
      baseRoot: 4,
      frets: [0, 2, 2, 1, 2, 0],
      barreFingers: [1, 2, 3, 1, 4, 1],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
  ],

  '9': [
    {
      baseRoot: 0,
      frets: [-1, 3, 2, 3, 3, 3],
      barreFingers: [0, 2, 1, 3, 3, 3],
      barreAlways: { fretOffset: 3, fromString: 1, toString: 3 },
    },
    {
      baseRoot: 4,
      frets: [0, 2, 0, 1, 0, 2],
      barreFingers: [1, 3, 1, 2, 1, 4],
      barreWhenShifted: { fretOffset: 0, fromString: 1, toString: 6 },
    },
  ],
};

/** Exact overrides for popular slash chords */
const SLASH_OVERRIDES: Record<string, ChordVoicing[]> = {
  'D/F#': [
    { frets: [2, 0, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3], baseFret: 1 },
    { frets: [2, -1, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3], baseFret: 1 },
  ],
  'G/B': [
    { frets: [-1, 2, 0, 0, 3, 3], fingers: [0, 1, 0, 0, 3, 4], baseFret: 1 },
    { frets: [-1, 2, 0, 0, 0, 3], fingers: [0, 1, 0, 0, 0, 3], baseFret: 1 },
  ],
  'C/G': [
    { frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, 0, 1, 0], baseFret: 1 },
  ],
  'Am/G': [
    { frets: [3, 0, 2, 2, 1, 0], fingers: [4, 0, 2, 3, 1, 0], baseFret: 1 },
  ],
  'F/C': [
    { frets: [-1, 3, 3, 2, 1, 1], fingers: [0, 3, 4, 2, 1, 1], baseFret: 1, barres: [{ fret: 1, fromString: 1, toString: 2 }] },
  ],
};

function normalizeRoot(root: string): string {
  return ENHARMONIC_TO_SHARP[root] ?? root;
}

function parseChordSymbol(raw: string): { root: string; quality: string; bass?: string } | null {
  const cleaned = raw
    .trim()
    .replace(/min/i, 'm')
    .replace(/M7/, 'maj7')
    .replace(/Δ/, 'maj7');
  const match = cleaned.match(/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/);
  if (!match) return null;
  return {
    root: normalizeRoot(match[1]),
    quality: match[2],
    bass: match[3] ? normalizeRoot(match[3]) : undefined,
  };
}

function buildVoicingFromTemplate(tpl: MovableTemplate, shift: number): ChordVoicing | null {
  if (tpl.openOnly && shift > 0) return null;

  const frets = tpl.frets.map((f) => (f < 0 ? -1 : f + shift)) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];

  const positive = frets.filter((f) => f > 0);
  const minFret = positive.length > 0 ? Math.min(...positive) : 1;
  const maxFret = positive.length > 0 ? Math.max(...positive) : 1;

  // Keep voicings in the practical fretboard range (up to 15th fret)
  if (maxFret > 15 || maxFret - minFret > 4) return null;

  const baseFret = maxFret <= 4 ? 1 : minFret;
  const fingers = shift === 0 ? tpl.openFingers ?? tpl.barreFingers : tpl.barreFingers ?? tpl.openFingers;

  const barres: Array<{ fret: number; fromString: number; toString: number }> = [];
  if (tpl.barreAlways) {
    barres.push({
      fret: tpl.barreAlways.fretOffset + shift,
      fromString: tpl.barreAlways.fromString,
      toString: tpl.barreAlways.toString,
    });
  } else if (shift > 0 && tpl.barreWhenShifted) {
    barres.push({
      fret: tpl.barreWhenShifted.fretOffset + shift,
      fromString: tpl.barreWhenShifted.fromString,
      toString: tpl.barreWhenShifted.toString,
    });
  }

  return {
    frets,
    fingers,
    baseFret,
    barres: barres.length > 0 ? barres : undefined,
  };
}

/**
 * Generates all playable open + CAGED barre voicings up the neck for a chord,
 * sorted from open/lowest fret up to the 12th fret (just like Ultimate Guitar).
 */
function generateAllVoicings(chordName: string): ChordVoicing[] {
  const parsed = parseChordSymbol(chordName);
  if (!parsed) return [];

  const rootIdx = NOTES_SHARP.indexOf(parsed.root);
  if (rootIdx === -1) return [];

  const keyWithBass = parsed.bass ? `${parsed.root}${parsed.quality}/${parsed.bass}` : null;
  const results: ChordVoicing[] = [];

  if (keyWithBass && SLASH_OVERRIDES[keyWithBass]) {
    results.push(...SLASH_OVERRIDES[keyWithBass]);
  }

  // Resolve quality template (fallback to base triad/7th if exotic extension)
  let templates = QUALITY_TEMPLATES[parsed.quality];
  if (!templates) {
    if (parsed.quality.startsWith('m') && !parsed.quality.startsWith('maj')) {
      templates = parsed.quality.includes('7') ? QUALITY_TEMPLATES['m7'] : QUALITY_TEMPLATES['m'];
    } else if (parsed.quality.includes('maj7')) {
      templates = QUALITY_TEMPLATES['maj7'];
    } else if (parsed.quality.includes('7')) {
      templates = QUALITY_TEMPLATES['7'];
    } else if (parsed.quality.includes('sus4')) {
      templates = QUALITY_TEMPLATES['sus4'];
    } else if (parsed.quality.includes('sus2')) {
      templates = QUALITY_TEMPLATES['sus2'];
    } else {
      templates = QUALITY_TEMPLATES[''];
    }
  }

  for (const tpl of templates) {
    const baseShift = (rootIdx - tpl.baseRoot + 12) % 12;

    const lowVoicing = buildVoicingFromTemplate(tpl, baseShift);
    if (lowVoicing) results.push(lowVoicing);

    // If the voicing is open (shift 0), also generate the 12th-fret octave barre version
    if (baseShift === 0 && !tpl.openOnly) {
      const octaveVoicing = buildVoicingFromTemplate(tpl, 12);
      if (octaveVoicing) results.push(octaveVoicing);
    }
  }

  return deduplicateAndSortVoicings(results);
}

function deduplicateAndSortVoicings(voicings: ChordVoicing[]): ChordVoicing[] {
  const seen = new Set<string>();
  const unique: ChordVoicing[] = [];

  for (const v of voicings) {
    const sig = v.frets.join(',');
    if (seen.has(sig)) continue;
    seen.add(sig);
    unique.push(v);
  }

  return unique.sort((a, b) => {
    const aHasOpen = a.frets.some((f) => f === 0) ? 0 : 1;
    const bHasOpen = b.frets.some((f) => f === 0) ? 0 : 1;
    if (aHasOpen !== bHasOpen) return aHasOpen - bHasOpen;
    if (a.baseFret !== b.baseFret) return a.baseFret - b.baseFret;
    const aMin = Math.min(...a.frets.filter((f) => f > 0), 99);
    const bMin = Math.min(...b.frets.filter((f) => f > 0), 99);
    return aMin - bMin;
  });
}

/**
 * Look up ALL playable voicings (open + barre chords up the neck) for a chord,
 * merging Ultimate Guitar's applicature voicings with the full generated CAGED set.
 */
export function lookupChordVoicings(
  chordName: string,
  applicature?: Record<string, ChordVoicing[]>
): ChordVoicing[] {
  const trimmed = chordName.trim();
  const fromUG = applicature?.[trimmed] ?? [];
  const generated = generateAllVoicings(trimmed);
  return deduplicateAndSortVoicings([...fromUG, ...generated]);
}

/**
 * Transpose a chord symbol by a number of semitones (positive or negative).
 */
export function transposeChord(chord: string, semitones: number): string {
  const shift = ((semitones % 12) + 12) % 12;
  if (shift === 0) return chord;

  const useFlats = chord.includes('b') && !chord.includes('#');
  const scale = useFlats ? NOTES_FLAT : NOTES_SHARP;

  const shiftNote = (note: string) => {
    const sharp = normalizeRoot(note);
    const idx = NOTES_SHARP.indexOf(sharp);
    if (idx === -1) return note;
    return scale[(idx + shift) % 12];
  };

  return chord.replace(/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/, (_, root, quality, bass) => {
    const nextRoot = shiftNote(root);
    const nextBass = bass ? `/${shiftNote(bass)}` : '';
    return `${nextRoot}${quality}${nextBass}`;
  });
}
