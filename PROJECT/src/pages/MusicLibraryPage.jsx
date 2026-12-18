import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { initialSongs } from '../data';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';

function MusicLibraryPage() {
  const navigate = useNavigate();
  const { currentPlan, planCapabilities } = useAuth();
  const { playSong } = usePlayer();
  const {
    favorites,
    playlists,
    offlineTrackIds,
    recentlyPlayed,
    toggleFavorite,
    toggleOfflineTrack,
    createPlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    getSongs,
    removeFromRecentlyPlayed,
    clearRecentlyPlayed,
  } = useMusicLibrary();

  const [activeTab, setActiveTab] = useState('favorites');
  const [playlistName, setPlaylistName] = useState('');
  const [selectedSongs, setSelectedSongs] = useState({});
  const [message, setMessage] = useState('');

  const favoriteSongs = useMemo(() => getSongs(favorites), [favorites, getSongs]);
  const offlineSongs = useMemo(() => getSongs(offlineTrackIds), [offlineTrackIds, getSongs]);

  function handleCreatePlaylist(e) {
    e.preventDefault();
    if (!playlistName.trim()) {
      setMessage('Please enter a playlist name.');
      return;
    }
    createPlaylist(playlistName);
    setPlaylistName('');
    setMessage('Playlist created successfully!');
  }

  function handleAddSong(playlistId) {
    const rawValue = selectedSongs[playlistId];
    if (!rawValue) {
      setMessage('Please select a song first.');
      return;
    }
    const songId = Number.isNaN(Number(rawValue)) ? rawValue : Number(rawValue);
    const playlist = playlists.find((p) => p.id === playlistId);
    if (playlist?.songIds.includes(songId)) {
      setMessage('This song is already in that playlist.');
      return;
    }

    addSongToPlaylist(playlistId, songId);
    setSelectedSongs((prev) => ({ ...prev, [playlistId]: '' }));
    setMessage('Song added to playlist!');
  }

  function handleOfflineToggle(song) {
    if (planCapabilities.offlineLimit === 0) {
      setMessage('Offline downloads require Plus, Pro, or Studio Hi-Fi.');
      return;
    }
    if (
      !offlineTrackIds.includes(song.id) &&
      offlineTrackIds.length >= planCapabilities.offlineLimit
    ) {
      setMessage(`You reached the ${planCapabilities.offlineLimit}-track limit on ${currentPlan}.`);
      return;
    }
    toggleOfflineTrack(song);
  }

  function renderSong(song, playlistId = null, index = 0, queue = []) {
    const isOffline = offlineTrackIds.includes(song.id);
    return (
      <div className="library-song" key={`${playlistId || 'fav'}-${song.id}`}>
        <img src={song.image} alt={song.name} />
        <div className="library-song-info">
          <h3>{song.name}</h3>
          <p>{song.artist}</p>
        </div>

        <button
          type="button"
          className="library-icon-button"
          onClick={() => playSong(index, queue)}
          aria-label={`Play ${song.name}`}
          title="Play"
        >
          <i className="fa-solid fa-play" />
        </button>

        <button
          type="button"
          className={`library-icon-button ${isOffline ? 'offline-active' : ''}`}
          onClick={() => handleOfflineToggle(song)}
          aria-label={isOffline ? `Remove ${song.name} from offline` : `Save ${song.name} offline`}
          title={isOffline ? 'Saved Offline' : 'Download for Offline'}
        >
          <i className={`fa-solid ${isOffline ? 'fa-circle-check' : 'fa-arrow-down'}`} />
        </button>

        {playlistId ? (
          <button
            type="button"
            className="library-icon-button"
            onClick={() => removeSongFromPlaylist(playlistId, song.id)}
            aria-label={`Remove ${song.name} from playlist`}
          >
            <i className="fa-solid fa-trash" />
          </button>
        ) : (
          <button
            type="button"
            className="library-icon-button favorite-active"
            onClick={() => toggleFavorite(song)}
            aria-label={`Remove ${song.name} from favorites`}
          >
            <i className="fa-solid fa-heart" />
          </button>
        )}
      </div>
    );
  }

  return (
    <section className="view-section active music-library-page">
      <div className="library-heading">
        <p className="mono-eyebrow">PERSONAL COLLECTION</p>
        <h1>
          Your <em className="serif-italic-accent">library</em>.
        </h1>
        <p>Keep your favorite tracks close, organize custom playlists, and track your listening.</p>
      </div>

      <div className="library-tabs">
        <button
          type="button"
          className={activeTab === 'favorites' ? 'active' : ''}
          onClick={() => setActiveTab('favorites')}
        >
          <i className="fa-solid fa-heart" /> Favorites ({favorites.length})
        </button>

        <button
          type="button"
          className={activeTab === 'playlists' ? 'active' : ''}
          onClick={() => setActiveTab('playlists')}
        >
          <i className="fa-solid fa-list" /> My Playlists ({playlists.length})
        </button>

        <button
          type="button"
          className={activeTab === 'offline' ? 'active' : ''}
          onClick={() => setActiveTab('offline')}
        >
          <i className="fa-solid fa-arrow-down" /> Offline ({offlineSongs.length})
        </button>
      </div>

      {message && (
        <p className="library-message" role="status">
          {message}
        </p>
      )}

      {activeTab === 'favorites' && (
        <div className="library-song-list">
          {favoriteSongs.length ? (
            favoriteSongs.map((song, index) => renderSong(song, null, index, favoriteSongs))
          ) : (
            <div className="library-empty">
              <i className="fa-regular fa-heart" />
              <h2>No favorites yet</h2>
              <p>Click the heart on any song to save it here.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'offline' && (
        <div className="library-song-list">
          {planCapabilities.offlineLimit === 0 ? (
            <div className="library-empty">
              <i className="fa-solid fa-crown" />
              <h2>Offline Mode Requires Plus or Higher</h2>
              <p>Upgrade from Free to cache tracks for uninterrupted offline listening.</p>
              <button
                type="button"
                className="btn-subtle-primary mt-6"
                onClick={() => navigate('/plans')}
              >
                View Subscription Plans
              </button>
            </div>
          ) : offlineSongs.length > 0 ? (
            offlineSongs.map((song, index) => renderSong(song, null, index, offlineSongs))
          ) : (
            <div className="library-empty">
              <i className="fa-solid fa-circle-arrow-down" />
              <h2>No offline tracks saved yet</h2>
              <p>Click the download icon on any favorite or playlist track to save it offline.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'playlists' && (
        <>
          <form className="create-playlist-form" onSubmit={handleCreatePlaylist}>
            <input
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              placeholder="Enter a new playlist name"
              aria-label="New playlist name"
            />
            <button type="submit">+ Create Playlist</button>
          </form>

          {playlists.map((playlist) => {
            const songs = getSongs(playlist.songIds);
            return (
              <div className="user-playlist" key={playlist.id}>
                <div className="user-playlist-heading">
                  <div
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/playlists/${playlist.id}`)}
                  >
                    <h2>{playlist.name}</h2>
                    <p>{songs.length} tracks · Open detail view</p>
                  </div>

                  <button
                    type="button"
                    className="library-delete-button"
                    onClick={() => deletePlaylist(playlist.id)}
                  >
                    Delete Playlist
                  </button>
                </div>

                <div className="add-song-row">
                  <select
                    value={selectedSongs[playlist.id] || ''}
                    onChange={(e) =>
                      setSelectedSongs((prev) => ({
                        ...prev,
                        [playlist.id]: e.target.value,
                      }))
                    }
                    aria-label={`Choose a song for ${playlist.name}`}
                  >
                    <option value="">Choose a song</option>
                    {initialSongs.map((song) => (
                      <option key={song.id} value={song.id}>
                        {song.name} · {song.artist}
                      </option>
                    ))}
                  </select>

                  <button type="button" onClick={() => handleAddSong(playlist.id)}>
                    Add Song
                  </button>
                </div>

                {songs.length ? (
                  <div className="library-song-list">
                    {songs.map((song, index) => renderSong(song, playlist.id, index, songs))}
                  </div>
                ) : (
                  <p className="empty-playlist-text">This playlist is empty. Add a song above.</p>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* Recently Played Section */}
      <section className="recently-played-section">
        <div className="recently-played-header">
          <h2>Recently Played</h2>
          {recentlyPlayed.length > 0 && (
            <button type="button" onClick={clearRecentlyPlayed}>
              Clear History
            </button>
          )}
        </div>

        {recentlyPlayed.length === 0 ? (
          <p className="empty-history">Your listening history will appear here.</p>
        ) : (
          <div className="recently-played-list">
            {recentlyPlayed.map((song, index) => (
              <div
                className="recently-played-card"
                key={song.id}
                onClick={() => playSong(index, recentlyPlayed)}
                style={{ cursor: 'pointer' }}
              >
                <img src={song.image} alt={song.name} className="recently-played-image" />
                <div className="recently-played-info">
                  <h3>{song.name}</h3>
                  <p>{song.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromRecentlyPlayed(song.id);
                  }}
                  title="Remove from history"
                  aria-label={`Remove ${song.name} from history`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default MusicLibraryPage;
