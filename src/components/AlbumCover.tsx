import { ALBUM_DATA } from '../data/album';
import { darken } from '../lib/util';
import { Logo } from './Logo';

interface Props {
  size?: number | string;
  className?: string;
}

export function AlbumCover({ size = 208, className }: Props) {
  const px = typeof size === 'number' ? size : 208;
  const tiny = px <= 64;
  const { color, title, coverUrl } = ALBUM_DATA;
  const bg = `radial-gradient(circle at 22% 18%, ${color} 0%, ${darken(color, 0.42)} 48%, #16100b 100%)`;

  return (
    <div className={`cover-wrap ${className ?? ''}`} style={{ width: size }}>
      <div className={`cover ${tiny ? 'tiny' : ''}`} style={{ aspectRatio: '1', background: bg }}>
        {coverUrl ? (
          <img className="cover-img" src={coverUrl} alt={title} />
        ) : (
          <>
            <svg className="cover-art-svg" viewBox="0 0 240 240" aria-hidden>
              <defs>
                <radialGradient id="vinylShade" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                  <stop offset="65%" stopColor="rgba(0,0,0,0.28)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.55)" />
                </radialGradient>
              </defs>
              {/* Geometric vinyl & waveform motif */}
              <circle cx="150" cy="128" r="88" fill="url(#vinylShade)" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
              <circle cx="150" cy="128" r="68" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <circle cx="150" cy="128" r="48" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              <circle cx="150" cy="128" r="24" fill="rgba(255,138,31,0.34)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
              <circle cx="150" cy="128" r="7" fill="#121212" />
              {!tiny && (
                <g stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeLinecap="round">
                  <line x1="24" y1="126" x2="24" y2="146" />
                  <line x1="34" y1="114" x2="34" y2="152" />
                  <line x1="44" y1="102" x2="44" y2="158" />
                  <line x1="54" y1="118" x2="54" y2="148" />
                </g>
              )}
            </svg>
            {!tiny && <div className="code">ALBUM 01</div>}
            {!tiny && <div className="ttl">{title}</div>}
            {!tiny && <Logo className="mark" mono />}
          </>
        )}
      </div>
    </div>
  );
}
