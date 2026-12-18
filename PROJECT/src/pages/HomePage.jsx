import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { initialSongs, initialArtists, initialPlaylists } from '../data';
import { useAuth } from '../context/AuthContext';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { fetchTrendingReleases } from '../services/musicApi';
import { getGreeting } from '../utils/formatters';
import { COVERS_SHEET_URL } from '../data/vasariCovers';
import SongCard from '../components/SongCard';
import CinematicHero from '../components/CinematicHero';

function HomePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { favorites, recentlyPlayed, getSongs } = useMusicLibrary();
  const { playSong } = usePlayer();

  // REST API state for Live Trending Releases
  const [liveTracks, setLiveTracks] = useState([]);
  const [apiStatus, setApiStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [apiError, setApiError] = useState('');

  const loadTrending = useCallback(async (signal) => {
    setApiStatus('loading');
    setApiError('');
    try {
      const tracks = await fetchTrendingReleases(signal);
      if (tracks.length === 0) {
        setLiveTracks([]);
        setApiStatus('empty');
      } else {
        setLiveTracks(tracks.slice(0, 5));
        setApiStatus('success');
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiError(err.message || 'Unable to reach catalog service.');
      setApiStatus('error');
    }
  }, []);

  useEffect(() => {
    const preload = new Image();
    preload.src = COVERS_SHEET_URL;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadTrending(controller.signal);
    return () => controller.abort();
  }, [loadTrending]);

  const greeting = useMemo(() => {
    const base = getGreeting();
    if (currentUser?.name) {
      return `${base}, ${currentUser.name.split(' ')[0]}`;
    }
    return base;
  }, [currentUser]);

  const quickPicks = useMemo(() => {
    const likedTile = {
      id: 'liked',
      title: 'Liked Songs',
      subtitle: `${favorites.length} ${favorites.length === 1 ? 'track' : 'tracks'}`,
      iconClass: 'fa-solid fa-heart',
      accent: 'liked',
      songIds: favorites,
    };

    const playlistTiles = initialPlaylists.map((pl) => {
      const firstTrack = initialSongs.find((s) => s.id === pl.songIds[0]);
      return {
        id: pl.id,
        title: pl.name,
        subtitle: `${pl.songIds.length} tracks`,
        image: firstTrack?.image,
        songIds: pl.songIds,
      };
    });

    return [likedTile, ...playlistTiles].slice(0, 4);
  }, [favorites]);

  const handlePlayQuickPick = (e, tile) => {
    e.stopPropagation();
    const tracks = getSongs(tile.songIds);
    if (tracks.length > 0) {
      playSong(0, tracks);
    } else {
      navigate('/browse');
    }
  };

  return (
    <section className="view-section active home-view">
      <CinematicHero greeting={greeting} />

      {/* 2x3 Compact Quick-Pick Grid */}
      <div className="section-container home-quick-section">
        <div className="section-heading-row">
          <div>
            <span className="mono-eyebrow">02 / QUICK ACCESS</span>
            <h2 className="section-title">
              Jump right <em className="serif-italic-accent">back</em> in.
            </h2>
          </div>
        </div>
        <div className="quick-picks-grid" aria-label="Quick picks">
          {quickPicks.map((tile) => (
            <div
              key={tile.id}
              className="quick-pick-tile"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/playlists/${tile.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/playlists/${tile.id}`)}
            >
              <div className={`quick-pick-thumb ${tile.accent || ''}`}>
                {tile.image ? (
                  <img src={tile.image} alt={tile.title} loading="lazy" />
                ) : (
                  <i className={tile.iconClass || 'fa-solid fa-music'} />
                )}
              </div>
              <div className="quick-pick-meta">
                <span className="quick-pick-title">{tile.title}</span>
                <span className="quick-pick-sub">{tile.subtitle}</span>
              </div>
              <button
                type="button"
                className="quick-pick-play"
                aria-label={`Play ${tile.title}`}
                onClick={(e) => handlePlayQuickPick(e, tile)}
              >
                <i className="fa-solid fa-play" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Played Shelf */}
      {recentlyPlayed.length > 0 && (
        <div className="section-container">
          <div className="section-heading-row">
            <div>
              <span className="mono-eyebrow">RECENTLY PLAYED</span>
              <h2 className="section-title">
                Jump <em className="serif-italic-accent">back</em> in.
              </h2>
              <p className="section-subtitle">Tracks you listened to recently.</p>
            </div>
            <button
              type="button"
              className="btn-link"
              onClick={() => navigate('/library')}
            >
              View Library <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
          <div className="songs-grid">
            {recentlyPlayed.slice(0, 6).map((song, index) => (
              <SongCard
                key={`recent-${song.id}`}
                song={song}
                index={index}
                queue={recentlyPlayed}
              />
            ))}
          </div>
        </div>
      )}

      {/* Editor's Daily Selection (#105 Illustrated Music Cards) */}
      <div className="section-container">
        <div className="section-heading-row">
          <div>
            <span className="mono-eyebrow">03 / CURATED COLLECTION</span>
            <h2 className="section-title">
              Wavify <em className="serif-italic-accent">essentials</em>.
            </h2>
            <p className="section-subtitle">Handpicked tracks ready for instant playback.</p>
          </div>
        </div>
        <div className="songs-grid songs-grid-posters">
          {initialSongs.slice(0, 12).map((song, index) => (
            <SongCard
              key={song.id}
              song={song}
              index={index}
              queue={initialSongs}
              coverIndex={index}
            />
          ))}
        </div>
      </div>

      {/* Live REST API Releases */}
      <div className="section-container">
        <div className="section-heading-row">
          <div>
            <span className="mono-eyebrow">04 / LIVE REST API</span>
            <h2 className="section-title">
              Live catalog <em className="serif-italic-accent">highlights</em>.
            </h2>
            <p className="section-subtitle">
              Real-time 30s audio previews fetched from the iTunes Search API.
            </p>
          </div>
          <button
            type="button"
            className="btn-link"
            onClick={() => navigate('/browse')}
          >
            Search Live Catalog <i className="fa-solid fa-chevron-right" />
          </button>
        </div>

        {apiStatus === 'loading' && (
          <div className="songs-grid" aria-busy="true" aria-label="Loading live releases">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div className="song-card skeleton-card" key={idx}>
                <div className="skeleton-art" />
                <div className="skeleton-line wide" />
                <div className="skeleton-line narrow" />
              </div>
            ))}
          </div>
        )}

        {apiStatus === 'error' && (
          <div className="api-state-box error" role="alert">
            <i className="fa-solid fa-wifi" />
            <div>
              <h4>Could not load live catalog highlights</h4>
              <p>{apiError || 'Check your connection and try again.'}</p>
            </div>
            <button
              type="button"
              className="btn-subtle-secondary"
              onClick={() => loadTrending()}
            >
              Retry
            </button>
          </div>
        )}

        {apiStatus === 'success' && (
          <div className="songs-grid">
            {liveTracks.map((song, index) => (
              <SongCard
                key={song.id}
                song={song}
                index={index}
                queue={liveTracks}
                showCategory
              />
            ))}
          </div>
        )}
      </div>

      {/* Signature Playlists */}
      <div className="section-container">
        <div className="section-heading-row">
          <div>
            <span className="mono-eyebrow">05 / CURATED MIXES</span>
            <h2 className="section-title">
              Made <em className="serif-italic-accent">for</em> you.
            </h2>
            <p className="section-subtitle">Curated moods across acoustic, pop, and regional beats.</p>
          </div>
        </div>
        <div className="playlists-grid">
          {initialPlaylists.map((pl) => {
            const firstSong = initialSongs.find((s) => s.id === pl.songIds[0]);
            return (
              <div
                className="playlist-card"
                key={pl.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/playlists/${pl.id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/playlists/${pl.id}`)}
              >
                <div
                  className="playlist-card-backdrop"
                  style={{
                    background: `radial-gradient(circle at top right, ${pl.color}, transparent 75%)`,
                  }}
                />
                <div className="playlist-card-content">
                  <div className="playlist-card-top-row">
                    {firstSong && (
                      <img
                        src={firstSong.image}
                        alt={pl.name}
                        className="playlist-mini-cover"
                        loading="lazy"
                      />
                    )}
                    <button
                      type="button"
                      className="playlist-card-play"
                      aria-label={`Play ${pl.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const tracks = getSongs(pl.songIds);
                        if (tracks.length > 0) playSong(0, tracks);
                      }}
                    >
                      <i className="fa-solid fa-play" />
                    </button>
                  </div>
                  <h3 className="playlist-card-title">{pl.name}</h3>
                  <p className="playlist-card-meta">{pl.songIds.length} tracks · Curated Mix</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Spotlight Artists */}
      <div className="section-container">
        <div className="section-heading-row">
          <div>
            <span className="mono-eyebrow">06 / ROSTER</span>
            <h2 className="section-title">
              Popular <em className="serif-italic-accent">artists</em>.
            </h2>
            <p className="section-subtitle">Explore artist profiles and top tracks.</p>
          </div>
          <button type="button" className="btn-link" onClick={() => navigate('/artists')}>
            Show all <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
        <div className="artists-grid-compact">
          {initialArtists.slice(0, 6).map((artist) => (
            <div
              className="artist-card"
              key={artist.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/artists/${artist.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/artists/${artist.id}`)}
            >
              <div className="artist-avatar-wrap">
                <img src={artist.image} alt={artist.name} loading="lazy" />
              </div>
              <h4 className="artist-card-name">{artist.name}</h4>
              <p className="artist-card-genre">{artist.genre.split('·')[0].trim()}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomePage;
