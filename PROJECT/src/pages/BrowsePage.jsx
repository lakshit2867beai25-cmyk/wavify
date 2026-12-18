import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { initialSongs } from '../data';
import { searchLiveCatalog } from '../services/musicApi';
import { parseDurationToSeconds, capitalizeWord } from '../utils/formatters';
import SongCard from '../components/SongCard';

function BrowsePage({ searchQuery, onSearchChange }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [catalogMode, setCatalogMode] = useState('local'); // 'local' | 'live'

  // Live REST API search state
  const [liveResults, setLiveResults] = useState([]);
  const [liveStatus, setLiveStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  const [liveError, setLiveError] = useState('');

  const categories = useMemo(
    () => [
      'All',
      ...new Set(initialSongs.map((song) => song.category).filter(Boolean)),
    ],
    []
  );

  const sortedLocalSongs = useMemo(() => {
    const query = (searchQuery || '').trim().toLowerCase();
    const filtered = initialSongs.filter((song) => {
      const matchesSearch =
        !query ||
        song.name.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        (song.category || '').toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' || song.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'artist-asc') return a.artist.localeCompare(b.artist);
      if (sortBy === 'duration-asc') {
        return parseDurationToSeconds(a.duration) - parseDurationToSeconds(b.duration);
      }
      return 0;
    });
  }, [searchQuery, selectedCategory, sortBy]);

  const executeLiveSearch = useCallback(async (term, signal) => {
    const clean = (term || '').trim();
    const queryToRun = clean || 'Arijit Singh';
    setLiveStatus('loading');
    setLiveError('');

    try {
      const tracks = await searchLiveCatalog(queryToRun, { limit: 18, signal });
      if (tracks.length === 0) {
        setLiveResults([]);
        setLiveStatus('empty');
      } else {
        setLiveResults(tracks);
        setLiveStatus('success');
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setLiveError(err.message || 'Failed to fetch tracks from catalog API.');
      setLiveStatus('error');
    }
  }, []);

  // Debounced REST API search when in live mode
  useEffect(() => {
    if (catalogMode !== 'live') return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      executeLiveSearch(searchQuery, controller.signal);
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [catalogMode, searchQuery, executeLiveSearch]);

  const handleReset = () => {
    onSearchChange('');
    setSelectedCategory('All');
    setSortBy('name-asc');
  };

  return (
    <section className="view-section active">
      <div className="browse-header browse-header-flex">
        <div>
          <span className="mono-eyebrow">CATALOG / DISCOVERY</span>
          <h1 className="section-title">
            Search & <em className="serif-italic-accent">explore</em>.
          </h1>
          <p className="section-subtitle">
            Browse curated tracks offline or search millions of songs via the live REST API.
          </p>
        </div>

        <div className="catalog-mode-switch" role="tablist" aria-label="Catalog source">
          <button
            type="button"
            role="tab"
            aria-selected={catalogMode === 'local'}
            className={`catalog-mode-btn ${catalogMode === 'local' ? 'active' : ''}`}
            onClick={() => setCatalogMode('local')}
          >
            <i className="fa-solid fa-compact-disc" /> Curated Library
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={catalogMode === 'live'}
            className={`catalog-mode-btn ${catalogMode === 'live' ? 'active' : ''}`}
            onClick={() => setCatalogMode('live')}
          >
            <i className="fa-solid fa-globe" /> Live Catalog (API)
          </button>
        </div>
      </div>

      {catalogMode === 'local' ? (
        <>
          <div className="browse-filter-bar">
            <div className="genre-filter-list">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`genre-filter-chip ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {capitalizeWord(category)}
                </button>
              ))}
            </div>

            <div className="sort-control">
              <label htmlFor="song-sort">Sort by</label>
              <select
                id="song-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name-asc">Name: A–Z</option>
                <option value="name-desc">Name: Z–A</option>
                <option value="artist-asc">Artist: A–Z</option>
                <option value="duration-asc">Shortest First</option>
              </select>
            </div>
          </div>

          <div className="browse-results-row">
            <p className="browse-results-count">
              Showing <strong>{sortedLocalSongs.length}</strong>{' '}
              {sortedLocalSongs.length === 1 ? 'track' : 'tracks'}
              {selectedCategory !== 'All' && ` in ${capitalizeWord(selectedCategory)}`}
              {searchQuery.trim() && ` matching "${searchQuery.trim()}"`}
            </p>

            {(searchQuery.trim() || selectedCategory !== 'All' || sortBy !== 'name-asc') && (
              <button type="button" className="reset-filters-button" onClick={handleReset}>
                <i className="fa-solid fa-rotate-left" /> Reset Filters
              </button>
            )}
          </div>

          <div className="songs-grid">
            {sortedLocalSongs.length > 0 ? (
              sortedLocalSongs.map((song, index) => (
                <SongCard
                  key={song.id}
                  song={song}
                  index={index}
                  queue={sortedLocalSongs}
                  showCategory
                />
              ))
            ) : (
              <div className="browse-empty-state">
                <i className="fa-solid fa-magnifying-glass" />
                <h3>No matching curated tracks</h3>
                <p>Try searching in the Live Catalog (API) or reset your filters.</p>
                <div className="empty-state-actions">
                  <button
                    type="button"
                    className="btn-subtle-primary"
                    onClick={() => setCatalogMode('live')}
                  >
                    Search Live API
                  </button>
                  <button type="button" className="reset-filters-button" onClick={handleReset}>
                    Clear filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="live-catalog-section">
          <div className="browse-results-row">
            <p className="browse-results-count">
              Live REST API results for{' '}
              <strong>"{searchQuery.trim() || 'Arijit Singh'}"</strong>
            </p>
            <button
              type="button"
              className="reset-filters-button"
              onClick={() => executeLiveSearch(searchQuery)}
            >
              <i className="fa-solid fa-arrows-rotate" /> Refresh
            </button>
          </div>

          {liveStatus === 'loading' && (
            <div className="songs-grid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div className="song-card skeleton-card" key={idx}>
                  <div className="skeleton-art" />
                  <div className="skeleton-line wide" />
                  <div className="skeleton-line narrow" />
                </div>
              ))}
            </div>
          )}

          {liveStatus === 'error' && (
            <div className="api-state-box error" role="alert">
              <i className="fa-solid fa-triangle-exclamation" />
              <div>
                <h4>Unable to fetch live catalog</h4>
                <p>{liveError}</p>
              </div>
              <button
                type="button"
                className="btn-subtle-primary"
                onClick={() => executeLiveSearch(searchQuery)}
              >
                Retry
              </button>
            </div>
          )}

          {liveStatus === 'empty' && (
            <div className="browse-empty-state">
              <i className="fa-solid fa-music" />
              <h3>No live tracks found</h3>
              <p>Try searching for another artist, song title, or album.</p>
            </div>
          )}

          {liveStatus === 'success' && (
            <div className="songs-grid">
              {liveResults.map((song, index) => (
                <SongCard
                  key={song.id}
                  song={song}
                  index={index}
                  queue={liveResults}
                  showCategory
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default BrowsePage;
