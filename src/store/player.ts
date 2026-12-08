import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALBUM_DATA, trackMap } from '../data/album';
import { activeLineIndex, shuffle as shuffleArr } from '../lib/util';

export type RepeatMode = 'off' | 'all' | 'one';
export type MobileTab = 'tracklist' | 'lyrics';

interface PlayerState {
  order: string[];
  index: number;
  currentId: string;
  playing: boolean;
  loading: boolean;
  mode: 'audio' | 'clock';
  position: number;
  duration: number;
  activeLine: number;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  muted: boolean;
  rate: number;
  lyricsOpen: boolean;
  mobileTab: MobileTab;
  likedTracks: Record<string, boolean>;
  albumLiked: boolean;
  statusNote: string | null;
}

const DEFAULT_ORDER = ALBUM_DATA.tracks.map((t) => t.id);
const FIRST_TRACK = ALBUM_DATA.tracks[0];

export const usePlayer = create<PlayerState>()(
  persist(
    (): PlayerState => ({
      order: DEFAULT_ORDER,
      index: 0,
      currentId: FIRST_TRACK.id,
      playing: false,
      loading: false,
      mode: FIRST_TRACK.audioUrl ? 'audio' : 'clock',
      position: 0,
      duration: FIRST_TRACK.duration,
      activeLine: -1,
      shuffle: false,
      repeat: 'off',
      volume: 0.9,
      muted: false,
      rate: 1,
      lyricsOpen: true,
      mobileTab: 'tracklist',
      likedTracks: {},
      albumLiked: false,
      statusNote: null,
    }),
    {
      name: 'album1-player',
      partialize: (s) => ({
        currentId: s.currentId,
        shuffle: s.shuffle,
        repeat: s.repeat,
        volume: s.volume,
        muted: s.muted,
        rate: s.rate,
        lyricsOpen: s.lyricsOpen,
        likedTracks: s.likedTracks,
        albumLiked: s.albumLiked,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const valid = trackMap.get(state.currentId) ?? FIRST_TRACK;
        const order = state.shuffle
          ? [valid.id, ...shuffleArr(DEFAULT_ORDER.filter((id) => id !== valid.id))]
          : DEFAULT_ORDER;
        state.currentId = valid.id;
        state.order = order;
        state.index = Math.max(0, order.indexOf(valid.id));
        state.duration = valid.duration;
        state.mode = valid.audioUrl?.trim() ? 'audio' : 'clock';
        state.playing = false;
        state.loading = false;
        state.position = 0;
        state.activeLine = -1;
      },
    },
  ),
);

const set = (p: Partial<PlayerState>) => usePlayer.setState(p);
const st = () => usePlayer.getState();

/* ------------------------------------------------------------------ engine */

let loadGen = 0;
let audio: HTMLAudioElement | null = null;
let ticker: number | undefined;
let lastTick = 0;

function getAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'auto';
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', () => {
      if (st().mode === 'audio' && st().playing && !audio!.ended) {
        set({ playing: false });
      }
    });
    audio.addEventListener('play', () => {
      if (st().mode === 'audio') set({ playing: true });
    });
    audio.addEventListener('error', () => {
      if (st().mode === 'audio') {
        set({
          mode: 'clock',
          loading: false,
          statusNote: 'Audio unavailable — running synced template clock',
        });
        if (st().playing) startTicker();
      }
    });
  }
  return audio;
}

function stopAudio() {
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
}

function stopTicker() {
  if (ticker !== undefined) {
    window.clearInterval(ticker);
    ticker = undefined;
  }
}

function startTicker() {
  stopTicker();
  lastTick = performance.now();
  ticker = window.setInterval(tick, 100);
}

function tick() {
  const s = st();
  const now = performance.now();
  const dt = Math.min(0.5, Math.max(0, (now - lastTick) / 1000));
  lastTick = now;
  if (!s.playing) return;

  const track = trackMap.get(s.currentId);
  if (!track) return;

  if (s.mode === 'audio' && audio) {
    const pos = audio.currentTime;
    set({
      position: pos,
      activeLine: activeLineIndex(track.lyrics, pos),
    });
    return;
  }

  // Template playback clock mode
  const nextPos = s.position + dt * s.rate;
  if (nextPos >= s.duration) {
    set({ position: s.duration, activeLine: activeLineIndex(track.lyrics, s.duration) });
    onEnded();
    return;
  }
  set({
    position: nextPos,
    activeLine: activeLineIndex(track.lyrics, nextPos),
  });
}

function updateMediaSession(id: string) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  const track = trackMap.get(id);
  if (!track) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: ALBUM_DATA.artist,
    album: ALBUM_DATA.title,
    artwork: [{ src: new URL('favicon.svg', location.href).href, sizes: '512x512', type: 'image/svg+xml' }],
  });
}

async function loadTrack(id: string, autoplay: boolean, startAt = 0) {
  const my = ++loadGen;
  const track = trackMap.get(id) ?? FIRST_TRACK;
  const url = track.audioUrl?.trim();

  stopAudio();
  stopTicker();
  updateMediaSession(track.id);

  const clampedStart = Math.max(0, Math.min(startAt, track.duration));

  if (url) {
    const a = getAudio();
    a.src = url;
    a.playbackRate = st().rate;
    a.volume = st().muted ? 0 : st().volume;
    set({
      currentId: track.id,
      mode: 'audio',
      loading: true,
      playing: autoplay,
      position: clampedStart,
      duration: track.duration,
      activeLine: autoplay || clampedStart > 0 ? activeLineIndex(track.lyrics, clampedStart) : -1,
      statusNote: null,
    });

    await new Promise<void>((res) => {
      const done = () => res();
      a.addEventListener('loadedmetadata', done, { once: true });
      a.addEventListener('error', done, { once: true });
    });

    if (my !== loadGen) return;

    if (a.error) {
      set({
        mode: 'clock',
        loading: false,
        duration: track.duration,
        statusNote: 'Audio unavailable — running synced template clock',
      });
      if (autoplay) startTicker();
      return;
    }

    const dur = isFinite(a.duration) && a.duration > 0 ? a.duration : track.duration;
    a.currentTime = Math.min(clampedStart, Math.max(0, dur - 0.5));
    set({
      duration: dur,
      loading: false,
      activeLine: autoplay || clampedStart > 0 ? activeLineIndex(track.lyrics, a.currentTime) : -1,
    });
    if (autoplay) {
      try {
        await a.play();
      } catch {
        set({ playing: false });
      }
    }
    startTicker();
  } else {
    set({
      currentId: track.id,
      mode: 'clock',
      loading: false,
      playing: autoplay,
      position: clampedStart,
      duration: track.duration,
      activeLine: autoplay || clampedStart > 0 ? activeLineIndex(track.lyrics, clampedStart) : -1,
      statusNote: null,
    });
    if (autoplay) startTicker();
  }
}

function onEnded() {
  const s = st();
  if (s.repeat === 'one') {
    seek(0);
    play();
    return;
  }
  next(true);
}

/* ------------------------------------------------------------------ actions */

export function play() {
  const s = st();
  const track = trackMap.get(s.currentId) ?? FIRST_TRACK;
  if (s.position >= s.duration - 0.1) {
    set({ position: 0, activeLine: activeLineIndex(track.lyrics, 0) });
    if (s.mode === 'audio' && audio) audio.currentTime = 0;
  }
  if (s.mode === 'audio') {
    const a = getAudio();
    if (!a.src && track.audioUrl?.trim()) {
      void loadTrack(track.id, true, s.position);
      return;
    }
    set({ playing: true });
    a.play().catch(() => set({ playing: false }));
    startTicker();
    return;
  }
  set({
    playing: true,
    activeLine: activeLineIndex(track.lyrics, s.position),
  });
  startTicker();
}

export function pause() {
  const s = st();
  set({ playing: false });
  stopTicker();
  if (s.mode === 'audio' && audio) {
    audio.pause();
  }
}

export function togglePlay() {
  if (st().playing) pause();
  else play();
}

export function playTrack(id: string) {
  const s = st();
  if (s.currentId === id) {
    togglePlay();
    return;
  }
  const idx = s.order.indexOf(id);
  set({ index: idx >= 0 ? idx : 0 });
  void loadTrack(id, true, 0);
}

export function playAlbum() {
  const s = st();
  if (s.currentId && trackMap.has(s.currentId)) {
    togglePlay();
    return;
  }
  const firstId = s.order[0] ?? FIRST_TRACK.id;
  set({ index: 0 });
  void loadTrack(firstId, true, 0);
}

export function seek(t: number) {
  const s = st();
  const track = trackMap.get(s.currentId);
  const dur = s.duration || track?.duration || 0;
  const clamped = Math.max(0, Math.min(t, dur));
  if (s.mode === 'audio' && audio) {
    audio.currentTime = clamped;
  }
  set({
    position: clamped,
    activeLine: track ? activeLineIndex(track.lyrics, clamped) : -1,
  });
}

export function seekToLine(lineIndex: number) {
  const s = st();
  const track = trackMap.get(s.currentId);
  const line = track?.lyrics[lineIndex];
  if (!line) return;
  seek(line.time + 0.01);
  if (!s.playing) play();
}

export function next(auto = false) {
  const s = st();
  const curIdx = s.order.indexOf(s.currentId);
  const nextIdx = curIdx + 1;
  if (nextIdx < s.order.length) {
    set({ index: nextIdx });
    void loadTrack(s.order[nextIdx], auto ? true : s.playing || true, 0);
    return;
  }
  if (s.repeat === 'all' && s.order.length > 0) {
    set({ index: 0 });
    void loadTrack(s.order[0], true, 0);
    return;
  }
  // End of album
  pause();
  seek(0);
  set({ activeLine: -1 });
}

export function prev() {
  const s = st();
  if (s.position > 4) {
    seek(0);
    return;
  }
  const curIdx = s.order.indexOf(s.currentId);
  const prevIdx = curIdx - 1;
  if (prevIdx >= 0) {
    set({ index: prevIdx });
    void loadTrack(s.order[prevIdx], s.playing || true, 0);
    return;
  }
  if (s.repeat === 'all' && s.order.length > 0) {
    const lastIdx = s.order.length - 1;
    set({ index: lastIdx });
    void loadTrack(s.order[lastIdx], s.playing || true, 0);
    return;
  }
  seek(0);
}

export function toggleShuffle() {
  const s = st();
  const nextShuffle = !s.shuffle;
  if (nextShuffle) {
    const rest = DEFAULT_ORDER.filter((id) => id !== s.currentId);
    const nextOrder = [s.currentId, ...shuffleArr(rest)];
    set({ shuffle: true, order: nextOrder, index: 0 });
  } else {
    set({
      shuffle: false,
      order: DEFAULT_ORDER,
      index: Math.max(0, DEFAULT_ORDER.indexOf(s.currentId)),
    });
  }
}

export function cycleRepeat() {
  const r = st().repeat;
  set({ repeat: r === 'off' ? 'all' : r === 'all' ? 'one' : 'off' });
}

export function setVolume(v: number) {
  const clamped = Math.max(0, Math.min(1, v));
  set({ volume: clamped, muted: clamped <= 0 });
  if (audio) audio.volume = clamped;
}

export function toggleMute() {
  const m = !st().muted;
  set({ muted: m });
  if (audio) audio.volume = m ? 0 : st().volume;
}

export function setRate(r: number) {
  set({ rate: r });
  if (audio) audio.playbackRate = r;
}

export function toggleLyrics() {
  set({ lyricsOpen: !st().lyricsOpen });
}

export function setLyricsOpen(open: boolean) {
  set({ lyricsOpen: open });
}

export function setMobileTab(tab: MobileTab) {
  set({ mobileTab: tab });
}

export function toggleTrackLike(id: string) {
  const cur = st().likedTracks;
  set({ likedTracks: { ...cur, [id]: !cur[id] } });
}

export function toggleAlbumLike() {
  set({ albumLiked: !st().albumLiked });
}

if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  ms.setActionHandler('play', () => play());
  ms.setActionHandler('pause', () => pause());
  ms.setActionHandler('nexttrack', () => next());
  ms.setActionHandler('previoustrack', () => prev());
  try {
    ms.setActionHandler('seekto', (d) => d.seekTime != null && seek(d.seekTime));
  } catch {
    /* unsupported */
  }
}

import.meta.hot?.accept(() => location.reload());
