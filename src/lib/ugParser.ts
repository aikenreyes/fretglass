import { ParsedBlock, PositionedChord } from '../types/music';

const CHORD_TAG_REGEX = /\[ch\](.*?)\[\/ch\]/g;
const SECTION_REGEX = /^\[([^\]/]+)\]$/;
const TAB_STRING_REGEX = /^\s*[eBGDAEabgd#]{0,2}\|[-0-9hHpPbBrRsS/\\~xX*().^v| ]{6,}/;

/**
 * Checks if a line consists solely of chords (in [ch]...[/ch] tags) and whitespace.
 */
function isChordOnlyLine(line: string): boolean {
  if (!line.includes('[ch]')) return false;
  const withoutChords = line.replace(CHORD_TAG_REGEX, '').trim();
  return withoutChords.length === 0;
}

/**
 * Extracts chord tokens and their visual column indices from a UG chord line.
 * Example: "  [ch]Em7[/ch]        [ch]G[/ch]" -> [{ chord: "Em7", position: 2 }, { chord: "G", position: 13 }]
 */
function extractPositionedChords(line: string): PositionedChord[] {
  const result: PositionedChord[] = [];
  let visualPos = 0;
  let cursor = 0;
  let match: RegExpExecArray | null;

  CHORD_TAG_REGEX.lastIndex = 0;
  while ((match = CHORD_TAG_REGEX.exec(line)) !== null) {
    const textBefore = line.slice(cursor, match.index);
    visualPos += textBefore.length;
    const chordText = match[1].trim();
    if (chordText) {
      result.push({ chord: chordText, position: visualPos });
    }
    visualPos += chordText.length;
    cursor = match.index + match[0].length;
  }

  return result;
}

/**
 * Parses inline [ch]Chord[/ch] markers mixed directly inside a lyric line
 * (e.g. ChordPro-like or inline UG lines).
 */
function parseInlineChordLyric(line: string): { chords: PositionedChord[]; lyric: string } {
  const chords: PositionedChord[] = [];
  let lyric = '';
  let cursor = 0;
  let match: RegExpExecArray | null;

  CHORD_TAG_REGEX.lastIndex = 0;
  while ((match = CHORD_TAG_REGEX.exec(line)) !== null) {
    lyric += line.slice(cursor, match.index);
    chords.push({ chord: match[1].trim(), position: lyric.length });
    cursor = match.index + match[0].length;
  }
  lyric += line.slice(cursor);
  return { chords, lyric };
}

/**
 * Parses Ultimate Guitar raw tab/chord content into structured blocks:
 * - section headers ([Verse 1], [Chorus], ...)
 * - chordLyric pairs (chords positioned directly above their respective lyric characters)
 * - chordsOnly lines (e.g. Intro progressions)
 * - tab blocks ([tab]...[/tab] or detected 6-string guitar tablature in standard number format)
 * - plain lyrics and blank spacers
 */
export function parseUGContent(raw: string): ParsedBlock[] {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const blocks: ParsedBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Handle explicit [tab] ... [/tab] blocks
    if (trimmed.startsWith('[tab]')) {
      const tabLines: string[] = [];
      let first = line.replace('[tab]', '');
      if (first.includes('[/tab]')) {
        tabLines.push(first.replace('[/tab]', ''));
        i++;
      } else {
        if (first.trim().length > 0) tabLines.push(first);
        i++;
        while (i < lines.length) {
          const cur = lines[i];
          if (cur.includes('[/tab]')) {
            const beforeEnd = cur.replace('[/tab]', '');
            if (beforeEnd.trim().length > 0) tabLines.push(beforeEnd);
            i++;
            break;
          }
          tabLines.push(cur);
          i++;
        }
      }

      // Check if this [tab] block is actual guitar tablature (number notation) or aligned chord+lyric
      const hasTabStrings = tabLines.some((l) => TAB_STRING_REGEX.test(l));
      if (hasTabStrings) {
        blocks.push({
          kind: 'tab',
          lines: tabLines.map((l) => l.replace(CHORD_TAG_REGEX, '$1')),
        });
      } else {
        // Recursively parse chord/lyric content inside [tab] wrappers
        blocks.push(...parseUGContent(tabLines.join('\n')));
      }
      continue;
    }

    // Detect unwrapped 6-string tablature lines
    if (TAB_STRING_REGEX.test(line)) {
      const tabLines: string[] = [];
      while (i < lines.length && (TAB_STRING_REGEX.test(lines[i]) || lines[i].trim() === '')) {
        if (lines[i].trim() === '' && tabLines.length >= 4) {
          break;
        }
        if (lines[i].trim() !== '') {
          tabLines.push(lines[i].replace(CHORD_TAG_REGEX, '$1'));
        }
        i++;
      }
      blocks.push({ kind: 'tab', lines: tabLines });
      continue;
    }

    // Blank line
    if (trimmed === '') {
      if (blocks.length > 0 && blocks[blocks.length - 1].kind !== 'blank') {
        blocks.push({ kind: 'blank' });
      }
      i++;
      continue;
    }

    // Section header like [Verse 1], [Chorus], [Bridge]
    const sectionMatch = trimmed.match(SECTION_REGEX);
    if (sectionMatch && !trimmed.startsWith('[ch]')) {
      blocks.push({ kind: 'section', title: sectionMatch[1].trim() });
      i++;
      continue;
    }

    // Chord-only line potentially followed by a lyric line
    if (isChordOnlyLine(line)) {
      const positioned = extractPositionedChords(line);
      const nextLine = i + 1 < lines.length ? lines[i + 1] : null;

      const nextIsLyric =
        nextLine !== null &&
        nextLine.trim() !== '' &&
        !nextLine.trim().startsWith('[tab]') &&
        !SECTION_REGEX.test(nextLine.trim()) &&
        !isChordOnlyLine(nextLine) &&
        !TAB_STRING_REGEX.test(nextLine) &&
        !nextLine.includes('[ch]');

      if (nextIsLyric && nextLine !== null) {
        blocks.push({
          kind: 'chordLyric',
          chords: positioned,
          lyric: nextLine,
        });
        i += 2;
      } else {
        blocks.push({
          kind: 'chordsOnly',
          chords: positioned.map((c) => c.chord),
        });
        i++;
      }
      continue;
    }

    // Inline chords mixed with lyrics on the same line
    if (line.includes('[ch]')) {
      const parsed = parseInlineChordLyric(line);
      blocks.push({ kind: 'chordLyric', chords: parsed.chords, lyric: parsed.lyric });
      i++;
      continue;
    }

    // Regular lyric line
    blocks.push({ kind: 'lyricOnly', text: line });
    i++;
  }

  return blocks;
}

/**
 * Extracts all unique chord names appearing in parsed blocks (in order of appearance).
 */
export function extractUniqueChords(blocks: ParsedBlock[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const block of blocks) {
    if (block.kind === 'chordLyric') {
      for (const c of block.chords) {
        if (!seen.has(c.chord)) {
          seen.add(c.chord);
          ordered.push(c.chord);
        }
      }
    } else if (block.kind === 'chordsOnly') {
      for (const c of block.chords) {
        if (!seen.has(c)) {
          seen.add(c);
          ordered.push(c);
        }
      }
    }
  }

  return ordered;
}
