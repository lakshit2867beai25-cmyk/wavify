import React from 'react';

function AboutPage() {
  return (
    <section className="view-section active">
      <div className="about-container">
        <div className="about-hero">
          <div className="brand-wave-icon large" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <h1 className="about-title">
            Wavify <em className="serif-italic-accent">Studio</em>
          </h1>
          <p className="about-tagline">
            Spotify-inspired Frontend Engineering React Application
          </p>
        </div>

        <div className="about-highlights-grid">
          <div className="about-card">
            <i className="fa-brands fa-react" />
            <h3>React Architecture & Hooks</h3>
            <p>
              Built with modular functional components, Context API providers, dynamic nested routes, and hooks including useState, useEffect, useRef, useMemo, and useCallback.
            </p>
          </div>
          <div className="about-card">
            <i className="fa-solid fa-globe" />
            <h3>Live REST API Integration</h3>
            <p>
              Integrates the iTunes Search REST API via async/await fetch with AbortController debouncing, loading skeletons, error recovery, and playable 30-second audio previews.
            </p>
          </div>
          <div className="about-card">
            <i className="fa-solid fa-crown" />
            <h3>Auth & Subscription Model</h3>
            <p>
              Dedicated Login and Sign Up pages with controlled validation, paired with a 4-tier subscription model that unlocks bitrate, full lyrics, EQ presets, and offline saving.
            </p>
          </div>
          <div className="about-card">
            <i className="fa-solid fa-vial-circle-check" />
            <h3>Performance & Testing</h3>
            <p>
              Route-level code splitting with React.lazy & Suspense, memoized cards, semantic HTML5/CSS3 responsive layout, and Jest + React Testing Library test coverage.
            </p>
          </div>
        </div>

        <div className="about-author-card">
          <h3>Technical Stack</h3>
          <p>Designed and engineered for Frontend Project Submission & Viva Evaluation.</p>
          <div className="author-tags">
            <span>React 18</span>
            <span>React Router v7</span>
            <span>Context API</span>
            <span>iTunes REST API</span>
            <span>HTML5 Audio (useRef)</span>
            <span>Jest & React Testing Library</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutPage;
