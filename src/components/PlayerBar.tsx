import { useState } from 'react';
import {
  Heart,
  Loader2,
  Mic2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALBUM_DATA, trackMap } from '../data/album';
import { fmtTime } from '../lib/util';
import {
  cycleRepeat,
  next,
  prev,
  seek,
  setLyricsOpen,
  setMobileTab,
  setRate,
  setVolume,
  toggleLyrics,
  toggleMute,
  togglePlay,
  toggleShuffle,
  toggleTrackLike,
  usePlayer,
} from '../store/player';
import { AlbumCover } from './AlbumCover';
import { Slider } from './Slider';

const RATES = [0.75, 1, 1.25, 1.5, 2];

export function PlayerBar() {
  const [rateMenuOpen, setRateMenuOpen] = useState(false);

  const currentId = usePlayer((s) => s.currentId);
  const playing = usePlayer((s) => s.playing);
  const loading = usePlayer((s) => s.loading);
  const position = usePlayer((s) => s.position);
  const duration = usePlayer((s) => s.duration);
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const volume = usePlayer((s) => s.volume);
  const muted = usePlayer((s) => s.muted);
  const rate = usePlayer((s) => s.rate);
  const lyricsOpen = usePlayer((s) => s.lyricsOpen);
  const mobileTab = usePlayer((s) => s.mobileTab);
  const likedTracks = usePlayer((s) => s.likedTracks);

  const track = trackMap.get(currentId) ?? ALBUM_DATA.tracks[0];
  const liked = !!likedTracks[track.id];
  const VolIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const handleMicClick = () => {
    if (window.innerWidth <= 900) {
      if (mobileTab === 'lyrics') {
        setMobileTab('tracklist');
      } else {
        setLyricsOpen(true);
        setMobileTab('lyrics');
      }
    } else {
      toggleLyrics();
    }
  };

  const lyricsActive = typeof window !== 'undefined' && window.innerWidth <= 900 ? mobileTab === 'lyrics' : lyricsOpen;

  return (
    <footer className="player">
      {/* Now Playing */}
      <div className="np">
        <AlbumCover size={56} />
        <div className="meta">
          <div className="t1">{track.title}</div>
          <div className="t2">
            {ALBUM_DATA.artist} · {ALBUM_DATA.title}
          </div>
        </div>
        <button
          type="button"
          className={`icon-btn ${liked ? 'on nodot' : ''}`}
          onClick={() => toggleTrackLike(track.id)}
          aria-label={liked ? 'Remove from liked tracks' : 'Save track'}
        >
          <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Center Transport & Progress */}
      <div className="controls">
        <div className="ctrl-row">
          <button
            type="button"
            className={`icon-btn hide-sm ${shuffle ? 'on' : ''}`}
            onClick={toggleShuffle}
            aria-label="Shuffle"
            title={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
          >
            <Shuffle size={16} />
          </button>
          <button type="button" className="icon-btn hide-sm" onClick={prev} aria-label="Previous" title="Previous">
            <SkipBack size={16} fill="currentColor" />
          </button>
          <button type="button" className="ctrl-play" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
            {loading ? (
              <Loader2 size={16} className="spin" />
            ) : playing ? (
              <Pause size={16} fill="currentColor" strokeWidth={0} />
            ) : (
              <Play size={16} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 }} />
            )}
          </button>
          <button type="button" className="icon-btn hide-sm" onClick={() => next()} aria-label="Next" title="Next">
            <SkipForward size={16} fill="currentColor" />
          </button>
          <button
            type="button"
            className={`icon-btn hide-sm ${repeat !== 'off' ? 'on' : ''}`}
            onClick={cycleRepeat}
            aria-label="Repeat"
            title={repeat === 'off' ? 'Enable repeat all' : repeat === 'all' ? 'Enable repeat one' : 'Disable repeat'}
          >
            {repeat === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </button>
        </div>

        <div className="bar-row">
          <span>{fmtTime(position)}</span>
          <Slider value={position} max={duration || 1} onChange={() => {}} onCommit={seek} label="Track progress" />
          <span>{fmtTime(duration)}</span>
        </div>
      </div>

      {/* Right Extras */}
      <div className="extras">
        <div className="rate-wrap hide-sm">
          <button
            type="button"
            className={`rate-btn ${rate !== 1 ? 'on' : ''}`}
            title="Playback speed"
            onClick={() => setRateMenuOpen((v) => !v)}
          >
            {rate}×
          </button>
          {rateMenuOpen && (
            <div className="rate-popover" onMouseLeave={() => setRateMenuOpen(false)}>
              {RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={r === rate ? 'active' : ''}
                  onClick={() => {
                    setRate(r);
                    setRateMenuOpen(false);
                  }}
                >
                  {r}×
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className={`icon-btn ${lyricsActive ? 'on' : ''}`}
          onClick={handleMicClick}
          aria-label="Toggle lyrics"
          title="Lyrics (L)"
        >
          <Mic2 size={16} />
        </button>

        <button
          type="button"
          className="icon-btn hide-sm"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
          title={muted ? 'Unmute (M)' : 'Mute (M)'}
        >
          <VolIcon size={16} />
        </button>

        <Slider
          className="vol hide-sm"
          value={muted ? 0 : volume}
          max={1}
          onChange={setVolume}
          label="Volume"
        />
      </div>

      <div className="mobile-progress">
        <div style={{ width: `${duration ? (position / duration) * 100 : 0}%` }} />
      </div>
    </footer>
  );
}
