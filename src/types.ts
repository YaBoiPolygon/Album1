export interface LyricLine {
  /** Timestamp in seconds when this lyric line becomes active. */
  time: number;
  /** Lyric text to display. */
  text: string;
  /** Optional section header badge, e.g. "[Verse 1]" or "[Chorus]". */
  section?: string;
}

export interface AlbumTrack {
  id: string;
  number: number;
  title: string;
  /** Short note or featured artist shown below the track title. */
  subtitle?: string;
  /** Track duration in seconds (used immediately and as fallback when no audioUrl is set). */
  duration: number;
  /** Optional audio file path or URL (e.g. "./audio/01-intro.mp3"). Leave empty to use the template playback clock. */
  audioUrl?: string;
  explicit?: boolean;
  lyrics: LyricLine[];
}

export interface AlbumData {
  id: string;
  title: string;
  artist: string;
  year: number;
  /** Primary hex colour used for the Spotify-style gradient wash and synced lyrics card. */
  color: string;
  description: string;
  /** Optional cover image path or URL. Leave empty to use the built-in Album 1 artwork template. */
  coverUrl?: string;
  /** Optional link for the subtle Portal pill in the top bar. */
  portalUrl?: string;
  tracks: AlbumTrack[];
}
