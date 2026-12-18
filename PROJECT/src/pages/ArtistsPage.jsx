import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { initialArtists } from '../data';
import { useMusicLibrary } from '../context/MusicLibraryContext';

function ArtistsPage() {
  const navigate = useNavigate();
  const { followedArtists } = useMusicLibrary();
  const [filterText, setFilterText] = useState('');

  const filteredArtists = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return initialArtists;
    return initialArtists.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
    );
  }, [filterText]);

  return (
    <section className="view-section active">
      <div className="section-heading-row">
        <div>
          <span className="mono-eyebrow">ROSTER / ARTISTS</span>
          <h1 className="section-title">
            Featured <em className="serif-italic-accent">artists</em>.
          </h1>
          <p className="section-subtitle">
            Select an artist to open their discography and live catalog previews.
          </p>
        </div>

        <div className="artist-filter-input">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Filter artists..."
            aria-label="Filter artists"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
        </div>
      </div>

      <div className="artists-grid">
        {filteredArtists.map((artist) => {
          const isFollowing = followedArtists.includes(artist.id);
          return (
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
              {isFollowing && <span className="artist-following-chip">Following</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default ArtistsPage;
