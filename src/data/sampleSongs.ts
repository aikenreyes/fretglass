import { SongGroup, TabVersionSummary } from '../types/music';
import { groupSongsByPopularity } from '../lib/ugClient';

const SAMPLE_VERSIONS: TabVersionSummary[] = [
  {
    id: 'sample-wonderwall-chords',
    songName: 'Wonderwall',
    artistName: 'Oasis',
    type: 'Chords',
    version: 1,
    votes: 48210,
    rating: 4.9,
    url: 'https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-chords-27596',
    capo: 2,
    tuning: 'E A D G B E',
    difficulty: 'novice',
    tonality: 'F#m',
    localContent: `[Intro]
[ch]Em7[/ch]  [ch]G[/ch]  [ch]Dsus4[/ch]  [ch]A7sus4[/ch]

[Verse 1]
[ch]Em7[/ch]             [ch]G[/ch]
Today is gonna be the day
             [ch]Dsus4[/ch]                  [ch]A7sus4[/ch]
That they're gonna throw it back to you
[ch]Em7[/ch]              [ch]G[/ch]
By now you should've somehow
    [ch]Dsus4[/ch]                 [ch]A7sus4[/ch]
Realized what you gotta do
[ch]Em7[/ch]                     [ch]G[/ch]
I don't believe that anybody
[ch]Dsus4[/ch]         [ch]A7sus4[/ch]          [ch]Cadd9[/ch]  [ch]Dsus4[/ch]  [ch]A7sus4[/ch]
Feels the way I do about you now

[Pre-Chorus]
    [ch]Cadd9[/ch]              [ch]D[/ch]                [ch]Em7[/ch]
And all the roads we have to walk are winding
    [ch]Cadd9[/ch]               [ch]D[/ch]                 [ch]Em7[/ch]
And all the lights that lead us there are blinding
[ch]Cadd9[/ch]             [ch]D[/ch]
There are many things that I would
[ch]G[/ch]       [ch]D/F#[/ch]    [ch]Em7[/ch]
Like to say to you
           [ch]A7sus4[/ch]
But I don't know how

[Chorus]
        [ch]Cadd9[/ch]   [ch]Em7[/ch]   [ch]G[/ch]
Because maybe
       [ch]Em7[/ch]                        [ch]Cadd9[/ch]   [ch]Em7[/ch]   [ch]G[/ch]
You're gonna be the one that saves me
    [ch]Em7[/ch]       [ch]Cadd9[/ch]   [ch]Em7[/ch]   [ch]G[/ch]
And after all
          [ch]Em7[/ch]        [ch]Cadd9[/ch]   [ch]Em7[/ch]   [ch]G[/ch]
You're my wonderwall`,
  },
  {
    id: 'sample-wonderwall-tab',
    songName: 'Wonderwall',
    artistName: 'Oasis',
    type: 'Tabs',
    version: 2,
    votes: 9340,
    rating: 4.7,
    url: 'https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-tabs-642',
    capo: 2,
    tuning: 'E A D G B E',
    difficulty: 'intermediate',
    localContent: `[Intro Riff - Acoustic]
[tab]
e|---3---3---3-3---|---3---3---3-3---|---3---3---3-3---|---3---3---3-3---|
B|---3---3---3-3---|---3---3---3-3---|---3---3---3-3---|---3---3---3-3---|
G|---0---0---0-0---|---0---0---0-0---|---2---2---2-2---|---0---0---0-0---|
D|---2---2---2-2---|---0---0---0-0---|---0---0---0-0---|---2---2---2-2---|
A|---2---2---2-2---|---2---2---2-2---|-----------------|---0---0---0-0---|
E|---0---0---0-0---|---3---3---3-3---|-----------------|-----------------|
[/tab]

[Pre-Chorus Arpeggio]
[tab]
e|-------3-------3-|-------2-------2-|-------3-------3-|
B|-----3-------3---|-----3-------3---|-----3-------3---|
G|---0-------0-----|---2-------2-----|---0-------0-----|
D|-----------------|-0---------------|-----------------|
A|-3---------------|-----------------|-----------------|
E|-----------------|-----------------|-0---------------|
[/tab]`,
  },
  {
    id: 'sample-wish-you-were-here-chords',
    songName: 'Wish You Were Here',
    artistName: 'Pink Floyd',
    type: 'Chords',
    version: 1,
    votes: 35620,
    rating: 4.9,
    url: 'https://tabs.ultimate-guitar.com/tab/pink-floyd/wish-you-were-here-chords-44555',
    tuning: 'E A D G B E',
    difficulty: 'novice',
    tonality: 'G',
    localContent: `[Intro]
[tab]
e|-----------------3-3---3-3---|-----------------3-3---3-3---|
B|-----------------3-3---3-3---|-----------------3-3---3-3---|
G|-----------------0-0---0-0---|-----------------0-0---0-0---|
D|-------0---2-----2-2---2-2---|-------0---2-----0-0---0-0---|
A|---0-2-----------2-2---2-2---|---0-2-----------2-2---2-2---|
E|-3---------------0-0---0-0---|-3---------------3-3---3-3---|
[/tab]

[Verse 1]
[ch]C[/ch]                          [ch]D[/ch]
So, so you think you can tell
            [ch]Am[/ch]                      [ch]G[/ch]
Heaven from Hell, blue skies from pain
                 [ch]D[/ch]                        [ch]C[/ch]
Can you tell a green field from a cold steel rail
               [ch]Am[/ch]                        [ch]G[/ch]
A smile from a veil, do you think you can tell

[Verse 2]
                   [ch]C[/ch]                         [ch]D[/ch]
How I wish, how I wish you were here
      [ch]Am[/ch]                                       [ch]G[/ch]
We're just two lost souls swimming in a fish bowl, year after year
[ch]D[/ch]                                   [ch]C[/ch]
Running over the same old ground, what have we found
         [ch]Am[/ch]                       [ch]G[/ch]
The same old fears, wish you were here`,
  },
  {
    id: 'sample-nothing-else-matters-tab',
    songName: 'Nothing Else Matters',
    artistName: 'Metallica',
    type: 'Tabs',
    version: 1,
    votes: 41280,
    rating: 4.9,
    url: 'https://tabs.ultimate-guitar.com/tab/metallica/nothing-else-matters-tabs-8519',
    tuning: 'E A D G B E',
    difficulty: 'intermediate',
    tonality: 'Em',
    localContent: `[Intro - Fingerpicking]
[tab]
e|-------0-------|-------0-------|-------0-------|-------0-------|
B|-----0---0-----|-----0---0-----|-----0---0-----|-----0---0-----|
G|---0-------0---|---0-------0---|---0-------0---|---0-------0---|
D|---------------|---------------|---------------|---------------|
A|---------------|---------------|---------------|---------------|
E|-0-------------|-0-------------|-0-------------|-0-------------|
[/tab]

[Main Melody]
[tab]
e|-------0---7---|---7---7h8p7---|-----5---3---2-|-----0---------|
B|-----0---------|---------------|---------------|-------0-------|
G|---0-----------|---------------|---------------|---0-----0-----|
D|---------------|---------------|---------------|---------------|
A|---------------|---------------|---------------|---------------|
E|-0-------------|---------------|---------------|-0-------------|
[/tab]

[Verse Chords]
[ch]Em[/ch]            [ch]D[/ch]            [ch]C[/ch]
So close, no matter how far
[ch]Em[/ch]                 [ch]D[/ch]           [ch]C[/ch]
Couldn't be much more from the heart
[ch]Em[/ch]            [ch]D[/ch]            [ch]C[/ch]
Forever trusting who we are
[ch]G[/ch]        [ch]B7[/ch]        [ch]Em[/ch]
And nothing else matters`,
  },
  {
    id: 'sample-hotel-california-chords',
    songName: 'Hotel California',
    artistName: 'Eagles',
    type: 'Chords',
    version: 1,
    votes: 31900,
    rating: 4.8,
    url: 'https://tabs.ultimate-guitar.com/tab/eagles/hotel-california-chords-46190',
    capo: 2,
    tuning: 'E A D G B E',
    difficulty: 'intermediate',
    tonality: 'Bm',
    localContent: `[Intro]
[ch]Am[/ch]  [ch]E7[/ch]  [ch]G[/ch]  [ch]D[/ch]  [ch]F[/ch]  [ch]C[/ch]  [ch]Dm[/ch]  [ch]E7[/ch]

[Verse 1]
[ch]Am[/ch]                        [ch]E7[/ch]
On a dark desert highway, cool wind in my hair
[ch]G[/ch]                     [ch]D[/ch]
Warm smell of colitas rising up through the air
[ch]F[/ch]                          [ch]C[/ch]
Up ahead in the distance, I saw a shimmering light
[ch]Dm[/ch]
My head grew heavy and my sight grew dim
[ch]E7[/ch]
I had to stop for the night

[Chorus]
[ch]F[/ch]                        [ch]C[/ch]
Welcome to the Hotel California
       [ch]E7[/ch]                                       [ch]Am[/ch]
Such a lovely place (such a lovely place), such a lovely face
[ch]F[/ch]                              [ch]C[/ch]
Plenty of room at the Hotel California
    [ch]Dm[/ch]                                          [ch]E7[/ch]
Any time of year (any time of year), you can find it here`,
  },
];

export const SAMPLE_SONGS: SongGroup[] = groupSongsByPopularity(SAMPLE_VERSIONS);
