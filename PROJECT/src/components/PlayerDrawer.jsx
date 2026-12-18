import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';

const EQ_PRESETS = [
  { id: 'Balanced', label: 'Balanced Studio', desc: 'Flat reference response' },
  { id: 'Warm Bass', label: 'Warm Bass', desc: '+4dB low-end warmth' },
  { id: 'Vocal Clarity', label: 'Vocal Clarity', desc: 'Presence boost for vocals & acoustic' },
  { id: 'Spatial Wide', label: 'Spatial Wide', desc: 'Expanded stereo soundstage' },
];

function PlayerDrawer() {
  const navigate = useNavigate();
  const { currentPlan, planCapabilities } = useAuth();
  const {
    currentQueue,
    currentSongIndex,
    currentSong,
    isDrawerOpen,
    drawerTab,
    eqPreset,
    setDrawerTab,
    setIsDrawerOpen,
    playSong,
    removeFromQueue,
    setEqPreset,
  } = usePlayer();

  const lyricsList = Array.isArray(currentSong?.lyrics) ? currentSong.lyrics : [];

  return (
    <aside
      className={`lyrics-drawer ${isDrawerOpen ? 'open' : ''}`}
      aria-label="Now playing drawer"
      aria-hidden={!isDrawerOpen}
    >
      <div className="drawer-header">
        <h3>
          <i className="fa-solid fa-headphones" />
          <span>Now Playing</span>
        </h3>
        <button
          type="button"
          className="btn-icon"
          onClick={() => setIsDrawerOpen(false)}
          aria-label="Close drawer"
        >
          <i className="fa-solid fa-xmark" />
        </button>
      </div>

      <div className="drawer-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'queue'}
          className={`drawer-tab ${drawerTab === 'queue' ? 'active' : ''}`}
          onClick={() => setDrawerTab('queue')}
        >
          Queue ({currentQueue.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'lyrics'}
          className={`drawer-tab ${drawerTab === 'lyrics' ? 'active' : ''}`}
          onClick={() => setDrawerTab('lyrics')}
        >
          Lyrics
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'eq'}
          className={`drawer-tab ${drawerTab === 'eq' ? 'active' : ''}`}
          onClick={() => setDrawerTab('eq')}
        >
          Audio EQ
        </button>
      </div>

      <div className="drawer-body">
        {drawerTab === 'queue' && (
          <div className="queue-list">
            <p className="drawer-section-label">NOW PLAYING</p>
            <div className="queue-item active-queue-item">
              <img src={currentSong.image} alt={currentSong.name} />
              <div className="queue-item-meta">
                <p className="queue-item-title">{currentSong.name}</p>
                <p className="queue-item-artist">{currentSong.artist}</p>
              </div>
              <span className="queue-playing-tag">Playing</span>
            </div>

            <p className="drawer-section-label" style={{ marginTop: 16 }}>
              NEXT IN QUEUE
            </p>
            {currentQueue.map((track, idx) => {
              if (idx === currentSongIndex) return null;
              return (
                <div
                  key={`${track.id}-${idx}`}
                  className="queue-item queue-clickable"
                  onClick={() => playSong(idx, currentQueue)}
                >
                  <img src={track.image} alt={track.name} />
                  <div className="queue-item-meta">
                    <p className="queue-item-title">{track.name}</p>
                    <p className="queue-item-artist">{track.artist}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-icon"
                    title="Remove from queue"
                    aria-label={`Remove ${track.name} from queue`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromQueue(idx);
                    }}
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {drawerTab === 'lyrics' && (
          <div>
            <div className="lyrics-track-info">
              <img src={currentSong.image} alt={currentSong.name} />
              <div>
                <h4>{currentSong.name}</h4>
                <p>{currentSong.artist}</p>
              </div>
            </div>

            <div className="lyrics-scroll-area">
              {lyricsList.length > 0 ? (
                <>
                  {(planCapabilities.fullLyrics ? lyricsList : lyricsList.slice(0, 1)).map(
                    (line, idx) => (
                      <p key={idx} className={`lyrics-line ${idx === 0 ? 'active' : ''}`}>
                        {line}
                      </p>
                    )
                  )}
                  {!planCapabilities.fullLyrics && (
                    <div className="drawer-upgrade-box">
                      <p>Full synchronized lyrics are included with Plus, Pro & Studio Hi-Fi.</p>
                      <button
                        type="button"
                        className="btn-subtle-primary"
                        onClick={() => {
                          setIsDrawerOpen(false);
                          navigate('/plans');
                        }}
                      >
                        Upgrade Plan
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted">Lyrics are not available for this track.</p>
              )}
            </div>
          </div>
        )}

        {drawerTab === 'eq' && (
          <div className="drawer-eq-panel">
            <div className="eq-status-card">
              <span className="eq-status-label">ACTIVE STREAM QUALITY</span>
              <h4>{planCapabilities.bitrate}</h4>
              <p>Current Tier: {currentPlan}</p>
            </div>

            <p className="drawer-section-label" style={{ marginTop: 18 }}>
              ACOUSTIC PRESETS
            </p>
            <div className="eq-presets-list">
              {EQ_PRESETS.map((preset) => {
                const locked = !planCapabilities.equalizer && preset.id !== 'Balanced';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={locked}
                    className={`eq-preset-item ${eqPreset === preset.id ? 'active' : ''} ${
                      locked ? 'locked' : ''
                    }`}
                    onClick={() => setEqPreset(preset.id)}
                  >
                    <div>
                      <strong>{preset.label}</strong>
                      <span>{preset.desc}</span>
                    </div>
                    {locked ? (
                      <i className="fa-solid fa-lock" />
                    ) : eqPreset === preset.id ? (
                      <i className="fa-solid fa-check" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {!planCapabilities.equalizer && (
              <div className="drawer-upgrade-box" style={{ marginTop: 16 }}>
                <p>Unlock Bass Boost, Vocal Clarity & Spatial Wide presets with Pro.</p>
                <button
                  type="button"
                  className="btn-subtle-primary"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    navigate('/plans');
                  }}
                >
                  Explore Pro Plans
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

export default PlayerDrawer;
