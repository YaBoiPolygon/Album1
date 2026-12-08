import { ExternalLink, Mic2 } from 'lucide-react';
import { ALBUM_DATA } from '../data/album';
import { toggleLyrics, usePlayer } from '../store/player';
import { Logo } from './Logo';

export function TopBar() {
  const lyricsOpen = usePlayer((s) => s.lyricsOpen);

  return (
    <header className="topbar">
      <div className="logo">
        <Logo />
        <span>IBfy</span>
        <span className="album-badge">{ALBUM_DATA.title}</span>
      </div>

      <div className="top-right">
        <button
          type="button"
          className={`pill-btn ${lyricsOpen ? 'white' : 'outline'}`}
          onClick={toggleLyrics}
          aria-pressed={lyricsOpen}
          title={lyricsOpen ? 'Hide Lyrics panel (L)' : 'Show Lyrics panel (L)'}
        >
          <Mic2 size={15} />
          <span>Lyrics</span>
        </button>

        {ALBUM_DATA.portalUrl && (
          <a
            className="pill-btn dark hide-sm"
            href={ALBUM_DATA.portalUrl}
            target="_blank"
            rel="noreferrer"
            title="Open Portal"
          >
            <span>Portal</span>
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </header>
  );
}
