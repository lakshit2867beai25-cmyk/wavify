import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusicLibrary } from '../context/MusicLibraryContext';
import { initialPlaylists } from '../data';

function Sidebar({ isMobileOpen, onCloseMobile }) {
  const navigate = useNavigate();
  const { currentUser, currentPlan } = useAuth();
  const { favorites, playlists } = useMusicLibrary();

  const handleNav = (path) => {
    navigate(path);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isMobileOpen ? 'active' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div
            className="sidebar-logo"
            role="button"
            tabIndex={0}
            onClick={() => handleNav('/')}
            onKeyDown={(e) => e.key === 'Enter' && handleNav('/')}
          >
            <div className="brand-wave-icon small" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <span className="logo-name">Wavify</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          <span className="menu-heading">DISCOVER</span>
          <NavLink
            to="/"
            end
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-house" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/browse"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-magnifying-glass" />
            <span>Search</span>
          </NavLink>

          <NavLink
            to="/artists"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-microphone-lines" />
            <span>Artists</span>
          </NavLink>

          <NavLink
            to="/library"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-book-open" />
            <span>Your Library</span>
            <span className="badge-count">{favorites.length + playlists.length}</span>
          </NavLink>

          <span className="menu-heading">PLAYLISTS</span>
          <NavLink
            to="/playlists/liked"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-heart" />
            <span>Liked Songs</span>
            {favorites.length > 0 && <span className="badge-count">{favorites.length}</span>}
          </NavLink>

          {initialPlaylists.slice(0, 3).map((pl) => (
            <NavLink
              key={pl.id}
              to={`/playlists/${pl.id}`}
              onClick={onCloseMobile}
              className={({ isActive }) => `nav-item sidebar-playlist-link ${isActive ? 'active' : ''}`}
            >
              <i className="fa-solid fa-list-music fa-compact-disc" />
              <span>{pl.name}</span>
            </NavLink>
          ))}

          {playlists.map((pl) => (
            <NavLink
              key={pl.id}
              to={`/playlists/${pl.id}`}
              onClick={onCloseMobile}
              className={({ isActive }) => `nav-item sidebar-playlist-link ${isActive ? 'active' : ''}`}
            >
              <i className="fa-regular fa-folder-open" />
              <span>{pl.name}</span>
            </NavLink>
          ))}

          <span className="menu-heading">ACCOUNT & INFO</span>
          <NavLink
            to="/plans"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-crown" />
            <span>Subscription</span>
            <span className="pill-badge">{currentPlan}</span>
          </NavLink>

          <NavLink
            to="/feedback"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-regular fa-comment-dots" />
            <span>Feedback</span>
          </NavLink>

          <NavLink
            to="/about"
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <i className="fa-solid fa-circle-info" />
            <span>About</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-upgrade-btn"
            onClick={() => handleNav('/plans')}
          >
            <div className="sidebar-upgrade-btn-left">
              <i className="fa-solid fa-crown" />
              <div className="sidebar-upgrade-btn-text">
                <span className="upgrade-sub">PLAN</span>
                <span className="upgrade-title">
                  {currentPlan === 'Free' ? 'Upgrade to Pro' : `${currentPlan} Active`}
                </span>
              </div>
            </div>
            <span className="sidebar-plan-pill">{currentPlan}</span>
          </button>

          <div
            className="user-profile-pill"
            role="button"
            tabIndex={0}
            onClick={() => handleNav(currentUser ? '/profile' : '/login')}
            onKeyDown={(e) => e.key === 'Enter' && handleNav(currentUser ? '/profile' : '/login')}
          >
            <div className="user-avatar">
              {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'W'}
            </div>
            <div className="user-meta">
              <span className="user-display-name">
                {currentUser ? currentUser.name : 'Sign in to Wavify'}
              </span>
              <span className="user-tier-tag">{currentPlan.toUpperCase()} TIER</span>
            </div>
            <i className="fa-solid fa-chevron-right user-action-btn" aria-hidden="true" />
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
