import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { initialSongs } from '../data';
import { useMusicLibrary } from './MusicLibraryContext';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const { addToRecentlyPlayed } = useMusicLibrary();

  const [currentQueue, setCurrentQueue] = useState(initialSongs);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [eqPreset, setEqPreset] = useState('Balanced');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('queue'); // 'queue' | 'lyrics' | 'eq'

  const audioRef = useRef(null);

  const currentSong = useMemo(
    () => currentQueue[currentSongIndex] || initialSongs[0],
    [currentQueue, currentSongIndex]
  );

  // Sync volume with HTML5 audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Sync play/pause & source transitions
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }, [currentSong.audio, isPlaying]);

  const playSong = useCallback(
    (index, newQueue) => {
      const queueToPlay = Array.isArray(newQueue) && newQueue.length > 0 ? newQueue : currentQueue;
      const safeIndex = Math.max(0, Math.min(index, queueToPlay.length - 1));
      const songToPlay = queueToPlay[safeIndex];
      if (!songToPlay) return;

      addToRecentlyPlayed(songToPlay);
      if (newQueue && newQueue.length > 0) {
        setCurrentQueue(newQueue);
      }
      setCurrentSongIndex(safeIndex);
      setCurrentTime(0);
      setIsPlaying(true);
    },
    [currentQueue, addToRecentlyPlayed]
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const nextSong = useCallback(() => {
    if (currentQueue.length === 0) return;
    if (repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    let nextIndex;
    if (isShuffle && currentQueue.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * currentQueue.length);
      } while (nextIndex === currentSongIndex);
    } else {
      nextIndex = (currentSongIndex + 1) % currentQueue.length;
    }

    const nextTrack = currentQueue[nextIndex];
    if (nextTrack) addToRecentlyPlayed(nextTrack);
    setCurrentSongIndex(nextIndex);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentQueue, currentSongIndex, isShuffle, repeatMode, addToRecentlyPlayed]);

  const prevSong = useCallback(() => {
    if (currentQueue.length === 0) return;
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevIndex = (currentSongIndex - 1 + currentQueue.length) % currentQueue.length;
    const prevTrack = currentQueue[prevIndex];
    if (prevTrack) addToRecentlyPlayed(prevTrack);
    setCurrentSongIndex(prevIndex);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentQueue, currentSongIndex, currentTime, addToRecentlyPlayed]);

  const seekTo = useCallback(
    (ratio) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      if (duration > 0 && audioRef.current) {
        const targetTime = clamped * duration;
        audioRef.current.currentTime = targetTime;
        setCurrentTime(targetTime);
      }
    },
    [duration]
  );

  const addToQueue = useCallback((song) => {
    if (!song) return;
    setCurrentQueue((prev) => {
      if (prev.some((item) => item.id === song.id)) return prev;
      return [...prev, song];
    });
  }, []);

  const removeFromQueue = useCallback(
    (indexToRemove) => {
      setCurrentQueue((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((_, idx) => idx !== indexToRemove);
        if (indexToRemove < currentSongIndex) {
          setCurrentSongIndex((i) => Math.max(0, i - 1));
        } else if (indexToRemove === currentSongIndex) {
          setCurrentSongIndex((i) => Math.min(i, filtered.length - 1));
        }
        return filtered;
      });
    },
    [currentSongIndex]
  );

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const openDrawer = useCallback((tab = 'queue') => {
    setDrawerTab(tab);
    setIsDrawerOpen(true);
  }, []);

  const toggleDrawerTab = useCallback(
    (tab) => {
      if (isDrawerOpen && drawerTab === tab) {
        setIsDrawerOpen(false);
      } else {
        setDrawerTab(tab);
        setIsDrawerOpen(true);
      }
    },
    [isDrawerOpen, drawerTab]
  );

  // Spacebar play/pause keyboard shortcut when not typing in form controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'Escape' && isDrawerOpen) {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, isDrawerOpen]);

  const progressPercent = useMemo(
    () => (duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0),
    [currentTime, duration]
  );

  const value = useMemo(
    () => ({
      currentQueue,
      currentSongIndex,
      currentSong,
      isPlaying,
      currentTime,
      duration,
      progressPercent,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      eqPreset,
      isDrawerOpen,
      drawerTab,
      playSong,
      togglePlay,
      nextSong,
      prevSong,
      seekTo,
      setVolume,
      setIsMuted,
      toggleShuffle,
      cycleRepeat,
      setEqPreset,
      addToQueue,
      removeFromQueue,
      setIsDrawerOpen,
      setDrawerTab,
      openDrawer,
      toggleDrawerTab,
    }),
    [
      currentQueue,
      currentSongIndex,
      currentSong,
      isPlaying,
      currentTime,
      duration,
      progressPercent,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      eqPreset,
      isDrawerOpen,
      drawerTab,
      playSong,
      togglePlay,
      nextSong,
      prevSong,
      seekTo,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      openDrawer,
      toggleDrawerTab,
    ]
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={currentSong?.audio || ''}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) setDuration(audioRef.current.duration);
        }}
        onEnded={nextSong}
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
