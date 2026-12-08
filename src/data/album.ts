import type { AlbumData, LyricLine } from '../types';

/** Helper used only for template placeholder lyrics — replace with your real timestamped lyrics below. */
function templateLyrics(trackNum: string, trackTitle: string, duration: number): LyricLine[] {
  const step = Math.floor(duration / 12);
  return [
    { time: 0, section: '[Intro]', text: `${trackTitle} — placeholder instrumental intro` },
    { time: step * 1, text: `Template lyric line 1 for Track ${trackNum}` },
    { time: step * 2, section: '[Verse 1]', text: 'Replace this line with your opening verse' },
    { time: step * 3, text: 'Click any line in this panel to jump the playback clock' },
    { time: step * 4, text: 'Each timestamp controls when the active highlight moves' },
    { time: step * 5, section: '[Chorus]', text: `Hook placeholder — ${trackTitle}` },
    { time: step * 6, text: 'Add your chorus lyrics and exact cue seconds here' },
    { time: step * 7, text: 'Drop an audio file into public/audio/ when ready' },
    { time: step * 8, section: '[Verse 2]', text: 'Second verse placeholder — swap with your real lines' },
    { time: step * 9, text: 'Synced lyrics highlight and auto-scroll as the track plays' },
    { time: step * 10, section: '[Outro]', text: `Closing refrain for Track ${trackNum}` },
    { time: step * 11, text: 'Fade out · end of track template' },
  ];
}

export const ALBUM_DATA: AlbumData = {
  id: 'album-1',
  title: 'Album 1',
  artist: 'YaBoiPolygon',
  year: 2026,
  color: '#ff8a1f',
  description: 'Tracklist & lyrics template — ready for your songs.',
  // Optional: set coverUrl to './cover.jpg' (placed in public/cover.jpg) or an https URL to replace the built-in template artwork.
  coverUrl: '',
  portalUrl: 'https://yaboipolygon.github.io',
  tracks: [
    {
      id: 'track-01',
      number: 1,
      title: 'Track 01 — Intro (Template)',
      subtitle: 'Template · Replace with opening track',
      duration: 168,
      audioUrl: '',
      lyrics: templateLyrics('01', 'Track 01 — Intro', 168),
    },
    {
      id: 'track-02',
      number: 2,
      title: 'Track 02 — Opening Signal (Template)',
      subtitle: 'Template · Ready for vocals & audio',
      duration: 210,
      audioUrl: '',
      lyrics: templateLyrics('02', 'Track 02 — Opening Signal', 210),
    },
    {
      id: 'track-03',
      number: 3,
      title: 'Track 03 — Midnight Static (Template)',
      subtitle: 'Template · Ready for vocals & audio',
      duration: 224,
      audioUrl: '',
      explicit: true,
      lyrics: templateLyrics('03', 'Track 03 — Midnight Static', 224),
    },
    {
      id: 'track-04',
      number: 4,
      title: 'Track 04 — Interlude (Template)',
      subtitle: 'Template · Short transition piece',
      duration: 196,
      audioUrl: '',
      lyrics: templateLyrics('04', 'Track 04 — Interlude', 196),
    },
    {
      id: 'track-05',
      number: 5,
      title: 'Track 05 — Centerpiece (Template)',
      subtitle: 'Template · Lead single slot',
      duration: 238,
      audioUrl: '',
      explicit: true,
      lyrics: templateLyrics('05', 'Track 05 — Centerpiece', 238),
    },
    {
      id: 'track-06',
      number: 6,
      title: 'Track 06 — Neon Drift (Template)',
      subtitle: 'Template · Ready for vocals & audio',
      duration: 204,
      audioUrl: '',
      lyrics: templateLyrics('06', 'Track 06 — Neon Drift', 204),
    },
    {
      id: 'track-07',
      number: 7,
      title: 'Track 07 — Late Night Tape (Template)',
      subtitle: 'Template · Ready for vocals & audio',
      duration: 216,
      audioUrl: '',
      lyrics: templateLyrics('07', 'Track 07 — Late Night Tape', 216),
    },
    {
      id: 'track-08',
      number: 8,
      title: 'Track 08 — Outro (Template)',
      subtitle: 'Template · Closing track slot',
      duration: 224,
      audioUrl: '',
      lyrics: templateLyrics('08', 'Track 08 — Outro', 224),
    },
  ],
};

export const trackMap = new Map(ALBUM_DATA.tracks.map((t) => [t.id, t]));
