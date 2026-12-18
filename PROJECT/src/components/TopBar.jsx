import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function TopBar({ searchQuery, onSearchChange, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, currentPlan, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // '/' keyboard shortcut focuses search bar
  useEffect(() => {
    const handleShortcut = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    onSearchChange(value);
    if (location.pathname !== '/browse') {
      navigate('/browse');
    }
  };

  return (
    <header className="top-nav">
      <div className="top-left">
        <button
          type="button"
          className="btn-icon circle mobile-menu-toggle"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <i className="fa-solid fa-bars" />
        </button>

        <div className="nav-history-arrows">
          <button
            type="button"
            className="btn-icon circle"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            title="Go back"
          >
            <i className="fa-solid fa-chevron-left" />
          </button>
          <button
            type="button"
            className="btn-icon circle"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            title="Go forward"
          >
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>

        <div className="global-search-bar">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            ref={searchInputRef}
            type="text"
            aria-label="Search tracks and artists"
            placeholder="What do you want to listen to? (Press /)"
            value={searchQuery}
            onChange={handleInputChange}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>
      </div>

      <div className="top-right">
        <button
          type="button"
          className="theme-switch-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title="Toggle light / dark theme"
        >
          <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
          <span className="hide-sm">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {!currentUser ? (
          <div className="top-auth-actions">
            <button
              type="button"
              className="btn-top-signup"
              onClick={() => navigate('/signup')}
            >
              Sign up
            </button>
            <button
              type="button"
              className="btn-subtle-primary btn-top-login"
              onClick={() => navigate('/login')}
            >
              Log in
            </button>
          </div>
        ) : (
          <div className="user-dropdown-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="btn-user-avatar"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-label="Account menu"
            >
              {currentUser.name.charAt(0).toUpperCase()}
            </button>

            {dropdownOpen && (
              <div className="dropdown-menu" role="menu">
                <div className="dropdown-header">
                  <span className="dropdown-user-name">{currentUser.name}</span>
                  <span className="dropdown-email">{currentUser.email}</span>
                  <span className="dropdown-plan-chip">{currentPlan} Plan</span>
                </div>
                <hr className="dropdown-divider" />
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                >
                  <i className="fa-regular fa-user" /> Profile Dashboard
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/plans');
                  }}
                >
                  <i className="fa-solid fa-crown" /> Manage Subscription
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/library');
                  }}
                >
                  <i className="fa-solid fa-book-open" /> Your Library
                </button>
                <hr className="dropdown-divider" />
                <button
                  type="button"
                  className="dropdown-item danger"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                    navigate('/');
                  }}
                >
                  <i className="fa-solid fa-right-from-bracket" /> Log out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default TopBar;
