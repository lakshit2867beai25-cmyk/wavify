import React, { useState, memo } from 'react';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { getCoverSpriteStyle } from '../data/vasariCovers';

const SongCard = memo(function SongCard({
  song,
  index,
  queue,
  showCategory = false,
  coverIndex = null,
}) {
  const { favorites, playlists, toggleFavorite, addSongToPlaylist } = useMusicLibrary();
  const { currentSong, isPlaying, playSong, togglePlay, addToQueue } = usePlayer();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addedNotice, setAddedNotice] = useState('');

  const isCurrent = currentSong?.id === song.id;
  const isFav = favorites.includes(song.id);
  const usePosterArt = typeof coverIndex === 'number';
  const posterStyle = usePosterArt ? getCoverSpriteStyle(coverIndex) : undefined;

  const handleCardClick = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(index, queue);
    }
  };

  const handleAddToPlaylist = (e, playlistId, playlistName) => {
    e.stopPropagation();
    addSongToPlaylist(playlistId, song);
    setAddedNotice(playlistName);
    setMenuOpen(false);
    setTimeout(() => setAddedNotice(''), 2000);
  };

  return (
    <article
      className={`song-card ${usePosterArt ? 'song-card-poster' : ''} ${
        isCurrent ? 'is-active-track' : ''
      }`}
      onClick={handleCardClick}
      aria-label={`${song.name} by ${song.artist}`}
    >
      <div className={`song-artwork-wrap ${usePosterArt ? 'poster-ratio' : ''}`}>
        {usePosterArt ? (
          <div
            className="vasari-cover-art"
            style={posterStyle}
            role="img"
            aria-label={`${song.name} illustrated cover`}
          />
        ) : (
          <img src={song.image} alt={`${song.name} cover`} loading="lazy" />
        )}

        {showCategory && song.category && (
          <span className="song-category-tag">{song.category}</span>
        )}

        <button
          type="button"
          className={`favorite-button ${isFav ? 'is-favorite' : ''}`}
          title={isFav ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
          aria-label={isFav ? `Remove ${song.name} from favorites` : `Add ${song.name} to favorites`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song);
          }}
        >
          <i className={isFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
        </button>

        <button
          type="button"
          className="song-card-play-btn"
          title={isCurrent && isPlaying ? `Pause ${song.name}` : `Play ${song.name}`}
          aria-label={isCurrent && isPlaying ? `Pause ${song.name}` : `Play ${song.name}`}
          onClick={(e) => {
            e.stopPropagation();
            handleCardClick();
          }}
        >
          <i className={`fa-solid ${isCurrent && isPlaying ? 'fa-pause' : 'fa-play'}`} />
        </button>
      </div>

      <div className="song-card-meta-row">
        <div className="song-card-meta">
          <h4 className="song-card-title">{song.name}</h4>
          <p className="song-card-artist">
            {song.artist}
            {song.duration ? ` · ${song.duration}` : ''}
          </p>
        </div>

        <div className="song-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="song-more-btn"
            title="More options"
            aria-label={`More options for ${song.name}`}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <i className="fa-solid fa-ellipsis" />
          </button>

          {menuOpen && (
            <div className="song-context-menu" role="menu">
              <button
                type="button"
                className="song-context-item"
                onClick={() => {
                  addToQueue(song);
                  setMenuOpen(false);
                }}
              >
                <i className="fa-solid fa-list-ul" /> Add to queue
              </button>
              <button
                type="button"
                className="song-context-item"
                onClick={() => {
                  toggleFavorite(song);
                  setMenuOpen(false);
                }}
              >
                <i className={isFav ? 'fa-solid fa-heart-crack' : 'fa-regular fa-heart'} />
                {isFav ? 'Remove from Liked' : 'Save to Liked Songs'}
              </button>

              {playlists.length > 0 && <div className="song-context-divider" />}
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  className="song-context-item"
                  onClick={(e) => handleAddToPlaylist(e, pl.id, pl.name)}
                >
                  <i className="fa-solid fa-plus" /> Add to {pl.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {addedNotice && <span className="song-added-pill">Added to {addedNotice}</span>}

      {isCurrent && (
        <div className="song-card-active-indicator" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </article>
  );
});

export default SongCard;
