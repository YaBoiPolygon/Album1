import { useEffect, useRef, useState } from 'react';
import { Mic2, X } from 'lucide-react';
import { ALBUM_DATA, trackMap } from '../data/album';
import { lyricBg } from '../lib/util';
import { seekToLine, setLyricsOpen, setMobileTab, usePlayer } from '../store/player';
import { AlbumCover } from './AlbumCover';

export function LyricsContent({ mobile = false }: { mobile?: boolean }) {
  const currentId = usePlayer((s) => s.currentId);
  const activeLine = usePlayer((s) => s.activeLine);
  const playing = usePlayer((s) => s.playing);
  const mode = usePlayer((s) => s.mode);
  const statusNote = usePlayer((s) => s.statusNote);

  const track = trackMap.get(currentId) ?? ALBUM_DATA.tracks[0];
  const lines = track.lyrics;
  const bg = lyricBg(ALBUM_DATA.color);

  const scroller = useRef<HTMLDivElement>(null);
  const programmatic = useRef(false);
  const [follow, setFollow] = useState(true);

  useEffect(() => {
    setFollow(true);
  }, [track.id]);

  useEffect(() => {
    if (!follow || activeLine < 0) return;
    const container = scroller.current;
    const el = container?.querySelector<HTMLElement>(`[data-lyric-i="${activeLine}"]`);
    if (el && container) {
      programmatic.current = true;
      const targetTop = el.offsetTop - container.clientHeight * 0.32;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      const timer = window.setTimeout(() => {
        programmatic.current = false;
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [activeLine, follow]);

  return (
    <div
      className={`rp-body scroll ${mobile ? 'mobile-lyrics-body' : ''}`}
      ref={scroller}
      onWheel={() => {
        if (!programmatic.current) setFollow(false);
      }}
      onTouchMove={() => setFollow(false)}
    >
      {/* Compact Now Playing summary card */}
      <div className="rp-np-card">
        <AlbumCover size={48} />
        <div className="rp-np-meta">
          <div className="rp-np-title">{track.title}</div>
          <div className="rp-np-sub">
            {ALBUM_DATA.artist} · {mode === 'audio' ? 'Audio synced' : 'Synced template'}
          </div>
        </div>
        {playing && <span className="rp-live-pill">Playing</span>}
      </div>

      {statusNote && <div className="rp-note">{statusNote}</div>}

      {/* Rich colored Synced Lyrics card */}
      <div className="rp-lyrics-card" style={{ background: bg }}>
        <div className="rp-lyrics-top">
          <span className="rp-lyrics-label">
            <Mic2 size={14} /> Synced Lyrics
          </span>
          <span className="rp-lyrics-hint">Click any line to seek</span>
        </div>

        <div className="rp-lyrics-lines">
          {lines.map((line, i) => (
            <div key={`${track.id}-${i}`}>
              {line.section && <div className="lyric-speaker">{line.section}</div>}
              <p
                data-lyric-i={i}
                className={`lyric-line rp-line ${i === activeLine ? 'on' : i < activeLine ? 'past' : ''}`}
                onClick={() => {
                  setFollow(true);
                  seekToLine(i);
                }}
              >
                {line.text}
              </p>
            </div>
          ))}
        </div>

        <div className="lyrics-foot">
          Track {String(track.number).padStart(2, '0')} · {ALBUM_DATA.title}
        </div>
      </div>

      {!follow && (
        <div className="sync-btn-wrap">
          <button
            type="button"
            className="pill-btn white"
            style={{ height: 34, padding: '0 16px', fontSize: 13 }}
            onClick={() => setFollow(true)}
          >
            Back to current line
          </button>
        </div>
      )}
    </div>
  );
}

export function LyricsPanel() {
  const lyricsOpen = usePlayer((s) => s.lyricsOpen);
  const currentId = usePlayer((s) => s.currentId);
  const track = trackMap.get(currentId) ?? ALBUM_DATA.tracks[0];

  if (!lyricsOpen) return null;

  return (
    <aside className="right" aria-label="Lyrics panel">
      <div className="rp-head">
        <div className="rp-head-title">
          <h3>Lyrics</h3>
          <span className="rp-head-sub">{track.title}</span>
        </div>
        <button
          type="button"
          className="icon-btn bg"
          onClick={() => {
            setLyricsOpen(false);
            setMobileTab('tracklist');
          }}
          aria-label="Close lyrics"
          title="Close lyrics"
        >
          <X size={18} />
        </button>
      </div>
      <LyricsContent />
    </aside>
  );
}
