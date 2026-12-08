# Album 1

A minimal, static Spotify-style single-album web player matching `IBfy`'s dark visual identity — with **only one album** and a prominent **synced lyrics** panel on the right (no left sidebar, no search, no accounts, no clutter).

## Features

- **Single-Album Focus**: 2-column layout (`Album View` + `Lyrics Panel`) with `IBfy`'s dark rounded panels, Figtree Variable typography, `#ff8a1f` accent, and gradient color wash.
- **Synced Lyrics Panel**: Open by default on desktop (`aside.right`) with clickable lyric lines that seek directly to timestamps, section badges (`[Intro]`, `[Verse 1]`, `[Chorus]`), smooth auto-scroll, and a `"Back to current line"` pill when scrolling manually. On mobile (`<= 900px`), switch cleanly between `Tracklist` and `Lyrics`.
- **Smart Playback Engine**:
  - When a track has `audioUrl` set, it plays real HTML5 `<audio>`.
  - When `audioUrl` is empty (default template mode), a built-in playback clock runs smoothly so Play/Pause, scrubbing, Next/Prev, Shuffle, Repeat, Speed (`0.75×`–`2×`), animated equalizer bars, and live synced lyrics progression all work immediately.
- **Keyboard Shortcuts**: `Space` (Play/Pause), `ArrowLeft` / `ArrowRight` (Seek ±5s), `L` (Toggle Lyrics), `M` (Mute).

## Customizing Your Songs, Lyrics & Cover Art

All album metadata, tracklist, audio paths, and synced lyrics live in [`src/data/album.ts`](src/data/album.ts):

1. **Album Details & Cover Art**:
   - Update `title`, `artist`, `year`, `color`, `description`, and `portalUrl` in `ALBUM_DATA`.
   - To use custom cover art, place your image in `public/cover.jpg` and set `coverUrl: './cover.jpg'`.
2. **Audio Files**:
   - Place your `.mp3` / `.wav` / `.m4a` files inside `public/audio/` (for example `public/audio/01-intro.mp3`).
   - Set `audioUrl: './audio/01-intro.mp3'` on the matching track in `ALBUM_DATA.tracks`.
3. **Tracks & Synced Lyrics**:
   - Update each track's `title`, `subtitle`, `duration` (seconds), optional `explicit` flag, and `lyrics` array (`{ time: number, text: string, section?: string }`).

## Development & Build

```bash
npm install
npm run dev
npm run build
```

Built with `base: './'` in `vite.config.ts` and ready for GitHub Pages via `.github/workflows/deploy.yml`.
