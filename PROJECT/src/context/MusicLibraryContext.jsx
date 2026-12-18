import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { initialSongs } from '../data';

const MusicLibraryContext = createContext();

function getSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function MusicLibraryProvider({ children }) {
  const [recentlyPlayed, setRecentlyPlayed] = useState(() =>
    getSavedData('wavify-recently-played', [])
  );
  const [favorites, setFavorites] = useState(() =>
    getSavedData('wavify-favorites', [])
  );
  const [playlists, setPlaylists] = useState(() =>
    getSavedData('wavify-user-playlists', [])
  );
  const [followedArtists, setFollowedArtists] = useState(() =>
    getSavedData('wavify-followed-artists', [])
  );
  const [offlineTrackIds, setOfflineTrackIds] = useState(() =>
    getSavedData('wavify-offline-tracks', [])
  );
  // Caches dynamically fetched REST API tracks so favorites/playlists preserve full metadata
  const [trackCache, setTrackCache] = useState(() =>
    getSavedData('wavify-track-cache', {})
  );

  useEffect(() => saveJson('wavify-favorites', favorites), [favorites]);
  useEffect(() => saveJson('wavify-user-playlists', playlists), [playlists]);
  useEffect(() => saveJson('wavify-followed-artists', followedArtists), [followedArtists]);
  useEffect(() => saveJson('wavify-offline-tracks', offlineTrackIds), [offlineTrackIds]);
  useEffect(() => saveJson('wavify-track-cache', trackCache), [trackCache]);

  const registerTrack = useCallback((song) => {
    if (!song || song.id == null) return;
    if (typeof song.id === 'number') return; // Already in initialSongs
    setTrackCache((prev) => {
      if (prev[song.id]) return prev;
      return { ...prev, [song.id]: song };
    });
  }, []);

  const toggleFavorite = useCallback(
    (songOrId) => {
      const songId = typeof songOrId === 'object' ? songOrId.id : songOrId;
      if (typeof songOrId === 'object') {
        registerTrack(songOrId);
      }
      setFavorites((prev) =>
        prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
      );
    },
    [registerTrack]
  );

  const toggleFollowArtist = useCallback((artistId) => {
    setFollowedArtists((prev) =>
      prev.includes(artistId) ? prev.filter((id) => id !== artistId) : [...prev, artistId]
    );
  }, []);

  const toggleOfflineTrack = useCallback(
    (songOrId) => {
      const songId = typeof songOrId === 'object' ? songOrId.id : songOrId;
      if (typeof songOrId === 'object') {
        registerTrack(songOrId);
      }
      setOfflineTrackIds((prev) =>
        prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
      );
    },
    [registerTrack]
  );

  const createPlaylist = useCallback((name) => {
    const trimmedName = (name || '').trim();
    if (!trimmedName) return null;

    const newPlaylist = {
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      songIds: [],
      createdAt: new Date().toISOString(),
    };

    setPlaylists((prev) => [...prev, newPlaylist]);
    return newPlaylist;
  }, []);

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((playlist) => playlist.id !== playlistId));
  }, []);

  const addToRecentlyPlayed = useCallback(
    (song) => {
      if (!song || song.id == null) return;
      registerTrack(song);
      setRecentlyPlayed((previous) => {
        const updatedHistory = [
          song,
          ...previous.filter((item) => item.id !== song.id),
        ].slice(0, 20);
        saveJson('wavify-recently-played', updatedHistory);
        return updatedHistory;
      });
    },
    [registerTrack]
  );

  const removeFromRecentlyPlayed = useCallback((songId) => {
    setRecentlyPlayed((previous) => {
      const updatedHistory = previous.filter((song) => song.id !== songId);
      saveJson('wavify-recently-played', updatedHistory);
      return updatedHistory;
    });
  }, []);

  const clearRecentlyPlayed = useCallback(() => {
    setRecentlyPlayed([]);
    try {
      localStorage.removeItem('wavify-recently-played');
    } catch {
      // Ignore
    }
  }, []);

  const addSongToPlaylist = useCallback(
    (playlistId, songOrId) => {
      const songId = typeof songOrId === 'object' ? songOrId.id : songOrId;
      if (typeof songOrId === 'object') {
        registerTrack(songOrId);
      }
      setPlaylists((prev) =>
        prev.map((playlist) =>
          playlist.id === playlistId && !playlist.songIds.includes(songId)
            ? { ...playlist, songIds: [...playlist.songIds, songId] }
            : playlist
        )
      );
    },
    [registerTrack]
  );

  const removeSongFromPlaylist = useCallback((playlistId, songId) => {
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, songIds: playlist.songIds.filter((id) => id !== songId) }
          : playlist
      )
    );
  }, []);

  const getSongs = useCallback(
    (songIds = []) => {
      return songIds
        .map((id) => initialSongs.find((song) => song.id === id) || trackCache[id])
        .filter(Boolean);
    },
    [trackCache]
  );

  const value = useMemo(
    () => ({
      favorites,
      playlists,
      followedArtists,
      offlineTrackIds,
      recentlyPlayed,
      toggleFavorite,
      toggleFollowArtist,
      toggleOfflineTrack,
      createPlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      getSongs,
      addToRecentlyPlayed,
      removeFromRecentlyPlayed,
      clearRecentlyPlayed,
      registerTrack,
    }),
    [
      favorites,
      playlists,
      followedArtists,
      offlineTrackIds,
      recentlyPlayed,
      toggleFavorite,
      toggleFollowArtist,
      toggleOfflineTrack,
      createPlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      getSongs,
      addToRecentlyPlayed,
      removeFromRecentlyPlayed,
      clearRecentlyPlayed,
      registerTrack,
    ]
  );

  return (
    <MusicLibraryContext.Provider value={value}>
      {children}
    </MusicLibraryContext.Provider>
  );
}

export function useMusicLibrary() {
  return useContext(MusicLibraryContext);
}
