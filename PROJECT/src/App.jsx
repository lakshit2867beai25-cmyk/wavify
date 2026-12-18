import React, { useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import PlayerBar from './components/PlayerBar';
import PlayerDrawer from './components/PlayerDrawer';

// Lazy-loaded route pages for production code splitting
const HomePage = lazy(() => import('./pages/HomePage'));
const BrowsePage = lazy(() => import('./pages/BrowsePage'));
const ArtistsPage = lazy(() => import('./pages/ArtistsPage'));
const ArtistDetailPage = lazy(() => import('./pages/ArtistDetailPage'));
const PlaylistDetailPage = lazy(() => import('./pages/PlaylistDetailPage'));
const MusicLibraryPage = lazy(() => import('./pages/MusicLibraryPage'));
const PlansPage = lazy(() => import('./pages/PlansPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));

function PageFallback() {
  return (
    <div className="page-suspense-fallback" role="status" aria-label="Loading page">
      <div className="brand-wave-icon small" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
      <span>Loading view...</span>
    </div>
  );
}

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-layout">
      <div className="wavify-grain" aria-hidden="true" />
      <Sidebar
        isMobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <TopBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <main className="main-viewport" id="mainViewport">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/browse"
              element={
                <BrowsePage
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              }
            />
            <Route path="/artists">
              <Route index element={<ArtistsPage />} />
              <Route path=":artistId" element={<ArtistDetailPage />} />
            </Route>
            <Route path="/playlists/:playlistId" element={<PlaylistDetailPage />} />
            <Route path="/playlists" element={<Navigate to="/playlists/liked" replace />} />
            <Route path="/library" element={<MusicLibraryPage />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/auth" element={<Navigate to="/login" replace />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      <PlayerDrawer />
      <PlayerBar />
    </div>
  );
}

export default App;
