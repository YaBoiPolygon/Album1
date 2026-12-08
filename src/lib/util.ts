import type { LyricLine } from '../types';

export function hexToHsl(hex: string): [number, number, number] {
  const m = hex.replace('#', '');
  const n = parseInt(m.length === 3 ? m.split('').map((c) => c + c).join('') : m, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

export function hsl(h: number, s: number, l: number) {
  return `hsl(${((h % 360) + 360) % 360} ${Math.max(0, Math.min(100, s))}% ${Math.max(0, Math.min(100, l))}%)`;
}

export function darken(color: string, amount = 0.45) {
  if (color.startsWith('#')) {
    const [h, s, l] = hexToHsl(color);
    return hsl(h, s, l * (1 - amount));
  }
  const m = color.match(/hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)/);
  if (m) return hsl(+m[1], +m[2], +m[3] * (1 - amount));
  return color;
}

/** Spotify-style lyrics background: the album hue at a fixed mid-dark lightness so white text always reads. */
export function lyricBg(color: string) {
  const m = color.match(/hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)/);
  const [h, s] = m ? [+m[1], +m[2]] : hexToHsl(color);
  const yellowish = h > 40 && h < 85;
  return hsl(h, Math.min(s, 62), yellowish ? 26 : 34);
}

export function fmtTime(sec: number) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function fmtLong(sec: number) {
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} hr ${min % 60} min`;
}

export function plural(n: number, word: string, pl = word + 's') {
  return `${n} ${n === 1 ? word : pl}`;
}

export function shuffle<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

/** Returns the index of the active lyric line for a playback position (in seconds). */
export function activeLineIndex(lines: LyricLine[], position: number): number {
  if (!lines.length) return -1;
  let idx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (position >= lines[i].time) idx = i;
    else break;
  }
  return idx;
}
