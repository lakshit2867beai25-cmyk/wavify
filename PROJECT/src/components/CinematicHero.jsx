import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { initialSongs } from '../data';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';

// MotionSites Media Shelf Scenes:
// 1. #29 BG: Floral Android ("Me when music")
// 2. #80 Video: Wireframe hand reaching toward human hand ("Music & You")
const HERO_SCENES = [
  {
    id: 'me-when-music',
    label: 'Me when music',
    indexLabel: '01',
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_230900_ef8565a6-16eb-4fe9-98e4-4b972d3f436d.mp4',
    objectPosition: '62% 38%',
    eyebrowSuffix: 'ME WHEN MUSIC',
    line1Prefix: 'Me when ',
    line1Em: 'music',
    line2Prefix: 'takes ',
    line2Em: 'over.',
    sub: 'Close your eyes and sink into curated Hindi, English, Punjabi and Haryanvi soundscapes.',
    showHandLabels: false,
  },
  {
    id: 'music-and-you',
    label: 'Music & You',
    indexLabel: '02',
    videoUrl:
      'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/stellarmind-hero.mp4',
    objectPosition: 'center 45%',
    eyebrowSuffix: 'MUSIC & YOU',
    line1Prefix: 'Where ',
    line1Em: 'music',
    line2Prefix: 'meets ',
    line2Em: 'you.',
    sub: 'Curated acoustic sessions paired with live catalog discovery in one composed listening room.',
    showHandLabels: true,
  },
];

function CinematicHero({ greeting }) {
  const navigate = useNavigate();
  const { currentPlan, planCapabilities } = useAuth();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const videoRef = useRef(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  const activeScene = HERO_SCENES[sceneIndex];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setVideoReady(false);
    video.muted = true;
    video.playsInline = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      video.pause();
      setVideoReady(true);
      return;
    }

    const markReady = () => setVideoReady(true);
    if (video.readyState >= 2) {
      markReady();
    } else {
      video.addEventListener('loadeddata', markReady, { once: true });
      video.addEventListener('canplay', markReady, { once: true });
    }
    const fallbackTimer = setTimeout(markReady, 1200);

    video.play().catch(() => {});

    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(video);
    }

    return () => {
      clearTimeout(fallbackTimer);
      video.removeEventListener('loadeddata', markReady);
      video.removeEventListener('canplay', markReady);
      if (observer) observer.disconnect();
    };
  }, [activeScene.videoUrl]);

  const handleListenClick = () => {
    if (isPlaying || currentSong) {
      togglePlay();
    } else {
      playSong(0, initialSongs);
    }
  };

  return (
    <section className="cinematic-hero" aria-label="Featured Wavify showcase">
      <div className="cinematic-hero-backdrop" aria-hidden="true" />

      <video
        ref={videoRef}
        key={activeScene.id}
        className={`cinematic-hero-video ${videoReady ? 'is-ready' : ''}`}
        style={{ objectPosition: activeScene.objectPosition }}
        src={activeScene.videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      <div className="cinematic-hero-scrim" aria-hidden="true" />

      {/* Dual-hand editorial callouts when #80 scene is active */}
      {activeScene.showHandLabels && (
        <div className="hero-hand-labels" aria-hidden="true">
          <div className="hero-hand-label hand-left appear-stage appear-delay-2">
            <span className="hand-label-index">01</span>
            <span className="hand-label-word">Music</span>
            <span className="hand-label-rule" />
          </div>
          <div className="hero-hand-label hand-right appear-stage appear-delay-3">
            <span className="hand-label-rule" />
            <span className="hand-label-word">You</span>
            <span className="hand-label-index">02</span>
          </div>
        </div>
      )}

      <div className="cinematic-hero-inner">
        {/* Top Meta Strip + Atmosphere Switcher */}
        <div className="hero-top-meta appear-stage appear-delay-1">
          <span className="mono-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            {activeScene.indexLabel} / {greeting.toUpperCase()} · {activeScene.eyebrowSuffix}
          </span>

          <div className="hero-top-controls">
            <div className="hero-scene-switcher liquid-glass" role="tablist" aria-label="Hero mood">
              {HERO_SCENES.map((scene, idx) => (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={sceneIndex === idx}
                  className={`hero-scene-btn ${sceneIndex === idx ? 'active' : ''}`}
                  onClick={() => setSceneIndex(idx)}
                >
                  {scene.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="liquid-glass hero-now-pill"
              onClick={togglePlay}
              title={isPlaying ? 'Pause current track' : 'Resume current track'}
            >
              <span className={`pill-live-dot ${isPlaying ? 'active' : ''}`} aria-hidden="true" />
              <span className="hero-now-label">
                {isPlaying ? 'Playing' : 'Queued'}: {currentSong.name}
              </span>
              <span className="hero-now-rate">{planCapabilities.bitrate}</span>
            </button>
          </div>
        </div>

        {/* Bottom-Anchored Editorial Headline & Actions */}
        <div className="hero-bottom-grid">
          <div className="hero-editorial-copy">
            <h1 className="hero-display-title">
              <span className="headline-mask-line appear-stage appear-delay-2">
                {activeScene.line1Prefix}
                <em className="serif-italic-accent">{activeScene.line1Em}</em>
              </span>
              <span className="headline-mask-line appear-stage appear-delay-3">
                {activeScene.line2Prefix}
                <em className="serif-italic-accent">{activeScene.line2Em}</em>
              </span>
            </h1>

            <p className="hero-editorial-sub appear-stage appear-delay-4">{activeScene.sub}</p>

            <div className="hero-cta-row appear-stage appear-delay-5">
              <button
                type="button"
                className="btn-editorial-solid"
                onClick={handleListenClick}
              >
                <span>{isPlaying ? 'Pause Session' : 'Listen Now'}</span>
                <span className="cta-arrow-chip" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>

              <button
                type="button"
                className="btn-editorial-glass liquid-glass"
                onClick={() => navigate('/browse')}
              >
                <span>Explore Catalog</span>
              </button>
            </div>
          </div>

          {/* Minimal Spec Strip (Bottom Right) */}
          <div className="hero-spec-strip appear-stage appear-delay-5" aria-label="Platform highlights">
            <div className="hero-spec-item">
              <span className="spec-index">01</span>
              <div>
                <span className="spec-value">{planCapabilities.bitrate}</span>
                <span className="spec-label">{currentPlan} Tier Output</span>
              </div>
            </div>
            <div className="hero-spec-item">
              <span className="spec-index">02</span>
              <div>
                <span className="spec-value">{initialSongs.length}+ Curated</span>
                <span className="spec-label">Instant Mixes</span>
              </div>
            </div>
            <div className="hero-spec-item">
              <span className="spec-index">03</span>
              <div>
                <span className="spec-value">Live API</span>
                <span className="spec-label">Global Search</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CinematicHero;
