import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { initialArtists, initialSongs } from '../data';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { searchLiveCatalog } from '../services/musicApi';
import SongCard from '../components/SongCard';

function ArtistDetailPage() {
  const { artistId } = useParams();
  const navigate = useNavigate();
  const { favorites, followedArtists, toggleFavorite, toggleFollowArtist } = useMusicLibrary();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();

  const [relatedTracks, setRelatedTracks] = useState([]);
  const [relatedStatus, setRelatedStatus] = useState('loading');

  const artist = useMemo(
    () => initialArtists.find((a) => a.id === artistId),
    [artistId]
  );

  const artistSongs = useMemo(() => {
    if (!artist) return [];
    return initialSongs.filter((s) =>
      s.artist.toLowerCase().includes(artist.name.toLowerCase())
    );
  }, [artist]);

  useEffect(() => {
    if (!artist) return;
    const controller = new AbortController();
    setRelatedStatus('loading');

    searchLiveCatalog(artist.name, { limit: 6, signal: controller.signal })
      .then((tracks) => {
        setRelatedTracks(tracks);
        setRelatedStatus(tracks.length > 0 ? 'success' : 'empty');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setRelatedStatus('error');
      });

    return () => controller.abort();
  }, [artist]);

  if (!artist) {
    return (
      <section className="view-section active">
        <div className="browse-empty-state">
          <i className="fa-solid fa-user-slash" />
          <h3>Artist not found</h3>
          <p>The artist profile you requested does not exist.</p>
          <button
            type="button"
            className="btn-subtle-primary"
            onClick={() => navigate('/artists')}
          >
            Back to Artists
          </button>
        </div>
      </section>
    );
  }

  const isFollowing = followedArtists.includes(artist.id);

  return (
    <section className="view-section active artist-detail-view">
      <button
        type="button"
        className="btn-subtle-secondary mb-4"
        onClick={() => navigate('/artists')}
      >
        <i className="fa-solid fa-arrow-left" /> All Artists
      </button>

      <div className="artist-banner">
        <div className="artist-banner-img-wrap">
          <img src={artist.image} alt={artist.name} />
        </div>
        <div className="artist-banner-info">
          <span className="verified-badge">
            <i className="fa-solid fa-circle-check" /> Verified Artist
          </span>
          <h1>{artist.name}</h1>
          <p className="artist-detail-genre">{artist.genre}</p>
          <p className="artist-detail-bio">{artist.bio}</p>
          <div className="artist-detail-actions">
            <button
              type="button"
              className="btn-subtle-primary"
              disabled={artistSongs.length === 0}
              onClick={() => playSong(0, artistSongs)}
            >
              <i className="fa-solid fa-play" /> Play Top Songs
            </button>
            <button
              type="button"
              className={`btn-subtle-secondary ${isFollowing ? 'is-following' : ''}`}
              onClick={() => toggleFollowArtist(artist.id)}
            >
              <i className={`fa-solid ${isFollowing ? 'fa-check' : 'fa-plus'}`} />
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </div>
        </div>
      </div>

      {/* Spotify-style numbered tracklist */}
      <div className="section-container">
        <h2 className="section-title mb-4">Popular Tracks</h2>
        <div className="tracklist-table" role="table" aria-label={`${artist.name} popular tracks`}>
          {artistSongs.map((song, idx) => {
            const isCurrent = currentSong?.id === song.id;
            const isFav = favorites.includes(song.id);
            return (
              <div
                key={song.id}
                role="row"
                className={`tracklist-row ${isCurrent ? 'active-row' : ''}`}
                onClick={() => (isCurrent ? togglePlay() : playSong(idx, artistSongs))}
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
                    className={`player-icon-btn ${isFav ? 'liked' : ''}`}
                    onClick={() => toggleFavorite(song)}
                    aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                  >
                    <i className={isFav ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                  </button>
                  <span className="tracklist-duration">{song.duration}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live API Discography Previews */}
      <div className="section-container">
        <div className="section-heading-row">
          <div>
            <h2 className="section-title">More on Live Catalog</h2>
            <p className="section-subtitle">
              30-second previews fetched dynamically for {artist.name}.
            </p>
          </div>
        </div>

        {relatedStatus === 'loading' && <p className="text-muted">Loading live catalog...</p>}
        {relatedStatus === 'error' && (
          <p className="text-muted">Live catalog is currently unreachable.</p>
        )}
        {relatedStatus === 'success' && (
          <div className="songs-grid">
            {relatedTracks.map((song, idx) => (
              <SongCard key={song.id} song={song} index={idx} queue={relatedTracks} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ArtistDetailPage;
