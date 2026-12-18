import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { useAuth } from '../context/AuthContext';
import { initialArtists } from '../data';
import { formatTime } from '../utils/formatters';

function PlayerBar() {
  const navigate = useNavigate();
  const { planCapabilities } = useAuth();
  const { favorites, toggleFavorite } = useMusicLibrary();
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    progressPercent,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    isDrawerOpen,
    drawerTab,
    togglePlay,
    nextSong,
    prevSong,
    seekTo,
    setVolume,
    setIsMuted,
    toggleShuffle,
    cycleRepeat,
    toggleDrawerTab,
  } = usePlayer();

  const isFav = favorites.includes(currentSong.id);

  const handleScrubClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    seekTo(clickX / rect.width);
  };

  const handleArtistClick = () => {
    const matchedArtist = initialArtists.find((a) =>
      currentSong.artist.toLowerCase().includes(a.name.toLowerCase())
    );
    if (matchedArtist) {
      navigate(`/artists/${matchedArtist.id}`);
    } else {
      navigate('/browse');
    }
  };

  return (
    <footer className="bottom-player-bar" aria-label="Audio player controls">
      {/* Left: Track artwork & metadata */}
      <div className="player-left">
        <div className="player-cover-wrap">
          <img src={currentSong.image} alt={currentSong.name} />
        </div>
        <div className="player-meta-text">
          <div className="player-title-row">
            <span className="player-title" title={currentSong.name}>
              {currentSong.name}
            </span>
            <button
              type="button"
              className="player-quality-tag"
              title="Audio quality based on your subscription tier"
              onClick={() => toggleDrawerTab('eq')}
            >
              {planCapabilities.bitrate}
            </button>
          </div>
          <button
            type="button"
            className="player-artist player-artist-link"
            onClick={handleArtistClick}
          >
            {currentSong.artist}
          </button>
        </div>

        <button
          type="button"
          className={`player-icon-btn ${isFav ? 'liked' : ''}`}
          onClick={() => toggleFavorite(currentSong)}
          aria-label={isFav ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
          title={isFav ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        >
          <i className={isFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
        </button>
      </div>

      {/* Center: Playback Controls & Scrubber */}
      <div className="player-center">
        <div className="player-buttons-row">
          <button
            type="button"
            className={`player-icon-btn ${isShuffle ? 'active' : ''}`}
            onClick={toggleShuffle}
            aria-label="Toggle shuffle"
            aria-pressed={isShuffle}
            title="Shuffle"
          >
            <i className="fa-solid fa-shuffle" />
          </button>

          <button
            type="button"
            className="player-icon-btn"
            onClick={prevSong}
            aria-label="Previous track"
            title="Previous"
          >
            <i className="fa-solid fa-backward-step" />
          </button>

          <button
            type="button"
            className="player-play-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`} />
          </button>

          <button
            type="button"
            className="player-icon-btn"
            onClick={nextSong}
            aria-label="Next track"
            title="Next"
          >
            <i className="fa-solid fa-forward-step" />
          </button>

          <button
            type="button"
            className={`player-icon-btn ${repeatMode !== 'off' ? 'active' : ''}`}
            onClick={cycleRepeat}
            aria-label={`Repeat mode: ${repeatMode}`}
            title={`Repeat: ${repeatMode}`}
          >
            <i className="fa-solid fa-repeat" />
            {repeatMode === 'one' && <span className="repeat-one-dot">1</span>}
          </button>
        </div>

        <div className="player-scrubber-row">
          <span className="time-label">{formatTime(currentTime)}</span>
          <div
            className="scrub-track"
            role="slider"
            tabIndex={0}
            aria-label="Seek audio position"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 0)}
            aria-valuenow={Math.round(currentTime || 0)}
            onClick={handleScrubClick}
          >
            <div className="scrub-progress" style={{ width: `${progressPercent}%` }} />
            <div className="scrub-thumb" style={{ left: `${progressPercent}%` }} />
          </div>
          <span className="time-label">{formatTime(duration) !== '0:00' ? formatTime(duration) : currentSong.duration}</span>
        </div>
      </div>

      {/* Right: Lyrics, Queue, Equalizer & Volume */}
      <div className="player-right">
        <button
          type="button"
          className={`player-icon-btn ${isDrawerOpen && drawerTab === 'lyrics' ? 'active' : ''}`}
          onClick={() => toggleDrawerTab('lyrics')}
          aria-label="Lyrics"
          title="Lyrics"
        >
          <i className="fa-solid fa-microphone" />
        </button>

        <button
          type="button"
          className={`player-icon-btn ${isDrawerOpen && drawerTab === 'queue' ? 'active' : ''}`}
          onClick={() => toggleDrawerTab('queue')}
          aria-label="Play queue"
          title="Queue"
        >
          <i className="fa-solid fa-list-ol" />
        </button>

        <button
          type="button"
          className={`player-icon-btn ${isDrawerOpen && drawerTab === 'eq' ? 'active' : ''}`}
          onClick={() => toggleDrawerTab('eq')}
          aria-label="Audio quality and equalizer"
          title="Audio Quality & Equalizer"
        >
          <i className="fa-solid fa-sliders" />
        </button>

        <div className="volume-slider-wrap">
          <button
            type="button"
            className="player-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            <i
              className={`fa-solid ${
                isMuted || volume === 0
                  ? 'fa-volume-xmark'
                  : volume < 0.5
                  ? 'fa-volume-low'
                  : 'fa-volume-high'
              }`}
            />
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              setVolume(nextVol);
              if (nextVol > 0 && isMuted) setIsMuted(false);
            }}
            className="vol-range"
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  );
}

export default PlayerBar;
