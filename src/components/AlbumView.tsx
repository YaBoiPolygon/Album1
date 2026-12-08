import { useRef, useState } from 'react';
import { Clock3, Heart, ListMusic, Mic2, Pause, Play, Shuffle } from 'lucide-react';
import { ALBUM_DATA, trackMap } from '../data/album';
import { darken, fmtLong, fmtTime, plural } from '../lib/util';
import {
  playAlbum,
  playTrack,
  setLyricsOpen,
  setMobileTab,
  toggleAlbumLike,
  toggleLyrics,
  toggleShuffle,
  toggleTrackLike,
  usePlayer,
} from '../store/player';
import { AlbumCover } from './AlbumCover';
import { EqBars } from './EqBars';
import { LyricsContent } from './LyricsPanel';

const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches;

export function AlbumView() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [solid, setSolid] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentId = usePlayer((s) => s.currentId);
  const playing = usePlayer((s) => s.playing);
  const shuffle = usePlayer((s) => s.shuffle);
  const albumLiked = usePlayer((s) => s.albumLiked);
  const likedTracks = usePlayer((s) => s.likedTracks);
  const lyricsOpen = usePlayer((s) => s.lyricsOpen);
  const mobileTab = usePlayer((s) => s.mobileTab);

  const totalSec = ALBUM_DATA.tracks.reduce((sum, t) => sum + t.duration, 0);
  const currentTrack = trackMap.get(currentId) ?? ALBUM_DATA.tracks[0];
  const color = ALBUM_DATA.color;

  return (
    <main className="main">
      <div
        className="scroll"
        ref={scrollRef}
        style={{ height: '100%' }}
        onScroll={(e) => setSolid((e.currentTarget as HTMLDivElement).scrollTop > 220)}
      >
        <div className="page">
          <div
            className="page-bg"
            style={{ background: `linear-gradient(${color} 0%, ${darken(color, 0.55)} 55%, var(--panel) 100%)` }}
          />
          <div
            className="page-bg"
            style={{ top: 332, height: 240, background: `linear-gradient(${darken(color, 0.75)}99, var(--panel))` }}
          />

          <div
            className={`sticky-head ${solid ? 'solid' : ''}`}
            style={{ background: solid ? darken(color, 0.55) : 'transparent', marginBottom: -64 }}
          >
            {solid && (
              <button
                type="button"
                className="play-fab sm"
                aria-label={playing ? 'Pause album' : 'Play album'}
                onClick={playAlbum}
              >
                {playing ? (
                  <Pause size={20} fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play size={20} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 }} />
                )}
              </button>
            )}
            <span className="title">{ALBUM_DATA.title}</span>
          </div>

          <div style={{ paddingTop: 32 }}>
            {/* Big Album Hero */}
            <section className="hero">
              <AlbumCover size={208} />
              <div className="hero-info">
                <div className="kind">Album</div>
                <h1 className={ALBUM_DATA.title.length > 22 ? 'long' : ''}>{ALBUM_DATA.title}</h1>
                <div className="desc">{ALBUM_DATA.description}</div>
                <div className="meta">
                  <b>{ALBUM_DATA.artist}</b>
                  <span className="dot" />
                  <span>{ALBUM_DATA.year}</span>
                  <span className="dot" />
                  <span>{plural(ALBUM_DATA.tracks.length, 'track')}</span>
                  <span className="dot" />
                  <span>~{fmtLong(totalSec)}</span>
                </div>
              </div>
            </section>

            {/* Action Bar */}
            <div className="actionbar">
              <button
                type="button"
                className="play-fab"
                aria-label={playing ? 'Pause album' : 'Play album'}
                onClick={playAlbum}
              >
                {playing ? (
                  <Pause size={24} fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play size={24} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 }} />
                )}
              </button>

              <button
                type="button"
                className={`big-icon ${shuffle ? 'on' : ''}`}
                onClick={toggleShuffle}
                aria-label="Shuffle"
                title={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
              >
                <Shuffle size={26} />
              </button>

              <button
                type="button"
                className={`big-icon ${albumLiked ? 'on' : ''}`}
                onClick={toggleAlbumLike}
                aria-label={albumLiked ? 'Remove album from favorites' : 'Save album'}
                title={albumLiked ? 'Saved' : 'Save album'}
              >
                <Heart size={26} fill={albumLiked ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                className={`pill-btn desktop-only-btn ${lyricsOpen ? 'white' : 'outline'}`}
                onClick={toggleLyrics}
              >
                <Mic2 size={15} />
                <span>{lyricsOpen ? 'Hide Lyrics' : 'Show Lyrics'}</span>
              </button>

              {/* Mobile Tracklist / Lyrics switcher */}
              <div className="mobile-tabs">
                <button
                  type="button"
                  className={`chip ${mobileTab === 'tracklist' ? 'on' : ''}`}
                  onClick={() => setMobileTab('tracklist')}
                >
                  <ListMusic size={14} /> Tracklist
                </button>
                <button
                  type="button"
                  className={`chip ${mobileTab === 'lyrics' ? 'on' : ''}`}
                  onClick={() => {
                    setLyricsOpen(true);
                    setMobileTab('lyrics');
                  }}
                >
                  <Mic2 size={14} /> Lyrics
                </button>
              </div>
            </div>

            {/* Mobile Lyrics Drawer View (<= 900px) */}
            {mobileTab === 'lyrics' && (
              <div className="mobile-lyrics-panel">
                <div className="mobile-lyrics-heading">
                  <span>Lyrics · {currentTrack.title}</span>
                </div>
                <LyricsContent mobile />
              </div>
            )}

            {/* Tracklist Table */}
            <div className={`tt ${mobileTab === 'lyrics' ? 'mobile-hide-tt' : ''}`}>
              <div className="tt-head">
                <div className="num">#</div>
                <div>Title</div>
                <div className="dur">
                  <Clock3 size={16} />
                </div>
              </div>

              {ALBUM_DATA.tracks.map((track) => {
                const isCur = currentId === track.id;
                const isLiked = !!likedTracks[track.id];
                const isSel = selectedId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`tt-row ${isSel ? 'sel' : ''} ${isCur ? 'current' : ''}`}
                    onClick={() => (isTouch ? playTrack(track.id) : setSelectedId(track.id))}
                    onDoubleClick={() => playTrack(track.id)}
                  >
                    <div className="num">
                      <span className="n">{isCur && playing ? <EqBars /> : track.number}</span>
                      <button
                        type="button"
                        className="play"
                        aria-label={isCur && playing ? `Pause ${track.title}` : `Play ${track.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          playTrack(track.id);
                        }}
                      >
                        {isCur && playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                      </button>
                    </div>

                    <div className="titlecell">
                      <div style={{ minWidth: 0 }}>
                        <div className="t1">{track.title}</div>
                        <div className="t2">
                          {track.explicit && <span className="badge-explicit">E</span>}
                          <span>{track.subtitle ?? ALBUM_DATA.artist}</span>
                        </div>
                      </div>
                    </div>

                    <div className="dur">
                      <button
                        type="button"
                        className={`icon-btn hov ${isLiked ? 'on nodot' : ''}`}
                        aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTrackLike(track.id);
                        }}
                      >
                        <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                      </button>
                      <span className="dur-time">{fmtTime(track.duration)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
