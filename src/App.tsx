import { useEffect } from 'react';
import { AlbumView } from './components/AlbumView';
import { LyricsPanel } from './components/LyricsPanel';
import { PlayerBar } from './components/PlayerBar';
import { TopBar } from './components/TopBar';
import { seek, toggleLyrics, toggleMute, togglePlay, usePlayer } from './store/player';

export function App() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'l') {
        toggleLyrics();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key === 'ArrowRight') {
        seek(usePlayer.getState().position + 5);
      } else if (e.key === 'ArrowLeft') {
        seek(usePlayer.getState().position - 5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app">
      <TopBar />
      <AlbumView />
      <LyricsPanel />
      <PlayerBar />
    </div>
  );
}
