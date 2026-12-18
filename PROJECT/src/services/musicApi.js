import { formatTime } from '../utils/formatters';

const ITUNES_API_BASE = 'https://itunes.apple.com/search';

/**
 * Maps a raw iTunes API track object into Wavify's normalized track shape.
 * Demonstrates ES6+ destructuring, template literals, and optional chaining.
 */
export function mapItunesTrack(track) {
  const {
    trackId,
    trackName,
    artistName,
    collectionName,
    primaryGenreName,
    artworkUrl100,
    previewUrl,
    trackTimeMillis,
    releaseDate,
  } = track;

  const highResArt = artworkUrl100
    ? artworkUrl100.replace('100x100bb', '500x500bb')
    : 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop';

  const durationSec = trackTimeMillis ? Math.round(trackTimeMillis / 1000) : 30;

  return {
    id: `itunes-${trackId}`,
    name: trackName || 'Untitled Track',
    artist: artistName || 'Unknown Artist',
    album: collectionName || 'Single',
    category: (primaryGenreName || 'pop').toLowerCase(),
    duration: formatTime(durationSec),
    releaseYear: releaseDate ? new Date(releaseDate).getFullYear() : null,
    image: highResArt,
    audio: previewUrl,
    isLiveApi: true,
    lyrics: [
      `${trackName || 'Track'} — ${artistName || 'Artist'}`,
      '30-second high-quality catalog preview powered by iTunes Search API.',
      `Album: ${collectionName || 'Single'}`,
    ],
  };
}

/**
 * Searches the live iTunes REST API for playable music tracks.
 * Supports AbortController for clean cancellation on rapid typing.
 *
 * @param {string} term - Search query
 * @param {{ limit?: number, signal?: AbortSignal }} [options]
 * @returns {Promise<Array>}
 */
export async function searchLiveCatalog(term, { limit = 16, signal } = {}) {
  const cleanTerm = (term || '').trim();
  if (!cleanTerm) return [];

  const params = new URLSearchParams({
    term: cleanTerm,
    media: 'music',
    entity: 'song',
    limit: String(limit),
  });

  const response = await fetch(`${ITUNES_API_BASE}?${params.toString()}`, {
    method: 'GET',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Catalog request failed with status ${response.status}`);
  }

  const data = await response.json();
  const results = Array.isArray(data?.results) ? data.results : [];

  return results
    .filter((item) => Boolean(item.previewUrl && item.trackName))
    .map(mapItunesTrack);
}

/**
 * Fetches curated "New & Trending" live releases across multiple queries in parallel.
 * Demonstrates Promise.allSettled asynchronous workflow.
 *
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array>}
 */
export async function fetchTrendingReleases(signal) {
  const seeds = ['Arijit Singh', 'Karan Aujla', 'The Weeknd'];
  const settled = await Promise.allSettled(
    seeds.map((seed) => searchLiveCatalog(seed, { limit: 4, signal }))
  );

  const combined = settled
    .filter((res) => res.status === 'fulfilled')
    .flatMap((res) => res.value);

  if (combined.length === 0) {
    const firstFailure = settled.find((res) => res.status === 'rejected');
    if (firstFailure) {
      throw firstFailure.reason;
    }
  }

  // Deduplicate by normalized track id
  const seen = new Set();
  return combined.filter((track) => {
    if (seen.has(track.id)) return false;
    seen.add(track.id);
    return true;
  });
}
