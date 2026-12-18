import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { usePlayer } from '../context/PlayerContext';

function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, currentPlan, subscription, planCapabilities, logout } = useAuth();
  const { favorites, playlists, recentlyPlayed, followedArtists, offlineTrackIds } =
    useMusicLibrary();
  const { playSong } = usePlayer();

  if (!currentUser) {
    return (
      <section className="view-section active">
        <div className="browse-empty-state">
          <i className="fa-regular fa-user" />
          <h3>Sign in to view your Profile</h3>
          <p>Log in or create a free Wavify account to view your listening activity and membership.</p>
          <div className="empty-state-actions">
            <button type="button" className="btn-subtle-primary" onClick={() => navigate('/login')}>
              Log In
            </button>
            <button
              type="button"
              className="btn-subtle-secondary"
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="view-section active">
      <div className="playlist-hero-banner">
        <div className="auth-avatar-large" style={{ width: 96, height: 96, fontSize: '2.4rem' }}>
          {currentUser.name.charAt(0).toUpperCase()}
        </div>
        <div className="playlist-banner-details">
          <span className="banner-tag">LISTENER PROFILE</span>
          <h1>{currentUser.name}</h1>
          <p>
            {currentUser.email} · {currentPlan} Tier ({planCapabilities.bitrate})
          </p>
          <div className="banner-actions">
            <button
              type="button"
              className="btn-subtle-primary"
              onClick={() => navigate('/plans')}
            >
              <i className="fa-solid fa-crown" /> Manage Subscription
            </button>
            <button
              type="button"
              className="btn-subtle-secondary"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <i className="fa-solid fa-right-from-bracket" /> Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Listening Overview Cards */}
      <div className="library-summary-cards mb-4">
        <div className="lib-card" onClick={() => navigate('/playlists/liked')}>
          <div className="lib-icon heart">
            <i className="fa-solid fa-heart" />
          </div>
          <div className="lib-info">
            <h3>{favorites.length} Liked Songs</h3>
            <p>Saved across all catalogs</p>
          </div>
        </div>

        <div className="lib-card" onClick={() => navigate('/library')}>
          <div className="lib-icon playlist">
            <i className="fa-solid fa-list" />
          </div>
          <div className="lib-info">
            <h3>{playlists.length} Playlists</h3>
            <p>{offlineTrackIds.length} tracks saved offline</p>
          </div>
        </div>

        <div className="lib-card" onClick={() => navigate('/artists')}>
          <div className="lib-icon crown">
            <i className="fa-solid fa-microphone-lines" />
          </div>
          <div className="lib-info">
            <h3>{followedArtists.length} Followed Artists</h3>
            <p>Billing: {subscription?.billingCycle || 'monthly'}</p>
          </div>
        </div>
      </div>

      {recentlyPlayed.length > 0 && (
        <div className="section-container mt-6">
          <h2 className="section-title mb-4">Recent Activity</h2>
          <div className="recently-played-list">
            {recentlyPlayed.slice(0, 5).map((song, idx) => (
              <div
                key={song.id}
                className="recently-played-card"
                style={{ cursor: 'pointer' }}
                onClick={() => playSong(idx, recentlyPlayed)}
              >
                <img src={song.image} alt={song.name} className="recently-played-image" />
                <div className="recently-played-info">
                  <h3>{song.name}</h3>
                  <p>{song.artist}</p>
                </div>
                <span className="tracklist-duration">{song.duration}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default ProfilePage;
