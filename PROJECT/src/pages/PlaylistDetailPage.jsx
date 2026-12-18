import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { initialPlaylists } from '../data';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { parseDurationToSeconds, formatTotalDuration } from '../utils/formatters';

function PlaylistDetailPage() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const {
    favorites,
    playlists,
    getSongs,
    toggleFavorite,
    removeSongFromPlaylist,
    deletePlaylist,
  } = useMusicLibrary();
  const { currentSong, isPlaying, playSong, togglePlay, addToQueue } = usePlayer();

  const playlistMeta = useMemo(() => {
    if (playlistId === 'liked') {
      return {
        id: 'liked',
        name: 'Liked Songs',
        typeLabel: 'PERSONAL COLLECTION',
        description: 'Every track you have hearted across curated and live catalogs.',
        songIds: favorites,
        isCustom: false,
        isLiked: true,
      };
    }

    const curated = initialPlaylists.find((p) => p.id === playlistId);
    if (curated) {
      return {
        ...curated,
        typeLabel: 'WAVIFY CURATED MIX',
        description: 'Hand-balanced tracks tailored for uninterrupted listening.',
        isCustom: false,
        isLiked: false,
      };
    }

    const custom = playlists.find((p) => p.id === playlistId);
    if (custom) {
      return {
        ...custom,
        typeLabel: 'CUSTOM PLAYLIST',
        description: 'Your personal playlist saved in Wavify.',
        isCustom: true,
        isLiked: false,
      };
    }

    return null;
  }, [playlistId, favorites, playlists]);

  const tracks = useMemo(() => {
    if (!playlistMeta) return [];
    return getSongs(playlistMeta.songIds);
  }, [playlistMeta, getSongs]);

  const totalRuntime = useMemo(() => {
    const totalSec = tracks.reduce(
      (sum, song) => sum + parseDurationToSeconds(song.duration),
      0
    );
    return formatTotalDuration(totalSec);
  }, [tracks]);

  if (!playlistMeta) {
    return (
      <section className="view-section active">
        <div className="browse-empty-state">
          <i className="fa-solid fa-folder-open" />
          <h3>Playlist not found</h3>
          <p>This playlist may have been removed.</p>
          <button
            type="button"
            className="btn-subtle-primary"
            onClick={() => navigate('/library')}
          >
            Go to Your Library
          </button>
        </div>
      </section>
    );
  }

  const coverImage = tracks[0]?.image;

  const handleShufflePlay = () => {
    if (tracks.length === 0) return;
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    playSong(0, shuffled);
  };

  return (
    <section className="view-section active">
      <div className={`playlist-hero-banner ${playlistMeta.isLiked ? 'liked-banner' : ''}`}>
        <div className="playlist-banner-art">
          {coverImage ? (
            <img
              src={coverImage}
              alt={playlistMeta.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
            />
          ) : (
            <i className={`fa-solid ${playlistMeta.isLiked ? 'fa-heart' : 'fa-music'}`} />
          )}
        </div>

        <div className="playlist-banner-details">
          <span className="banner-tag">{playlistMeta.typeLabel}</span>
          <h1>{playlistMeta.name}</h1>
          <p>
            {playlistMeta.description} · {tracks.length}{' '}
            {tracks.length === 1 ? 'track' : 'tracks'}
            {tracks.length > 0 ? ` · ${totalRuntime}` : ''}
          </p>

          <div className="banner-actions">
            <button
              type="button"
              className="btn-subtle-primary"
              disabled={tracks.length === 0}
              onClick={() => playSong(0, tracks)}
            >
              <i className="fa-solid fa-play" /> Play All
            </button>
            <button
              type="button"
              className="btn-subtle-secondary"
              disabled={tracks.length === 0}
              onClick={handleShufflePlay}
            >
              <i className="fa-solid fa-shuffle" /> Shuffle
            </button>
            {playlistMeta.isCustom && (
              <button
                type="button"
                className="library-delete-button"
                onClick={() => {
                  deletePlaylist(playlistMeta.id);
                  navigate('/library');
                }}
              >
                <i className="fa-solid fa-trash" /> Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {tracks.length === 0 ? (
        <div className="browse-empty-state">
          <i className="fa-regular fa-circle-play" />
          <h3>This playlist is empty</h3>
          <p>Explore the catalog and click the heart or options button to add songs.</p>
          <button
            type="button"
            className="btn-subtle-primary"
            onClick={() => navigate('/browse')}
          >
            Find Songs
          </button>
        </div>
      ) : (
        <div className="tracklist-table" role="table" aria-label={playlistMeta.name}>
          {tracks.map((song, idx) => {
            const isCurrent = currentSong?.id === song.id;
            const isFav = favorites.includes(song.id);

            return (
              <div
                key={song.id}
                role="row"
                className={`tracklist-row ${isCurrent ? 'active-row' : ''}`}
                onClick={() => (isCurrent ? togglePlay() : playSong(idx, tracks))}
              >
                <span className="tracklist-num">
                  {isCurrent && isPlaying ? (
                    <i className="fa-solid fa-volume-high" />
                  ) : (
                    idx + 1
                  )}
                </span>

                <div className="tracklist-main">
                  <img src={song.image} alt={song.name} />
                  <div>
                    <p className="tracklist-title">{song.name}</p>
                    <p className="tracklist-artist">{song.artist}</p>
                  </div>
                </div>

                <span className="tracklist-category">{song.category}</span>

                <div className="tracklist-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="player-icon-btn"
                    title="Add to queue"
                    aria-label={`Add ${song.name} to queue`}
                    onClick={() => addToQueue(song)}
                  >
                    <i className="fa-solid fa-list-ul" />
                  </button>

                  <button
                    type="button"
                    className={`player-icon-btn ${isFav ? 'liked' : ''}`}
                    onClick={() => toggleFavorite(song)}
                    aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <i className={isFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                  </button>

                  {playlistMeta.isCustom && (
                    <button
                      type="button"
                      className="player-icon-btn"
                      title="Remove from playlist"
                      aria-label={`Remove ${song.name} from playlist`}
                      onClick={() => removeSongFromPlaylist(playlistMeta.id, song.id)}
                    >
                      <i className="fa-solid fa-xmark" />
                    </button>
                  )}

                  <span className="tracklist-duration">{song.duration}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default PlaylistDetailPage;
