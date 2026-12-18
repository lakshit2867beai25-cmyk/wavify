import { searchLiveCatalog, mapItunesTrack } from '../services/musicApi';

describe('musicApi REST service', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('mapItunesTrack normalizes API track fields', () => {
    const mapped = mapItunesTrack({
      trackId: 999,
      trackName: 'Midnight City',
      artistName: 'M83',
      collectionName: 'Hurry Up',
      primaryGenreName: 'Electronic',
      artworkUrl100: 'https://example.com/100x100bb.jpg',
      previewUrl: 'https://example.com/preview.m4a',
      trackTimeMillis: 243000,
    });

    expect(mapped.id).toBe('itunes-999');
    expect(mapped.image).toContain('500x500bb.jpg');
    expect(mapped.duration).toBe('4:03');
    expect(mapped.isLiveApi).toBe(true);
  });

  test('searchLiveCatalog returns mapped playable tracks on HTTP 200', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            trackId: 101,
            trackName: 'Kesariya',
            artistName: 'Arijit Singh',
            previewUrl: 'https://example.com/a.m4a',
            trackTimeMillis: 180000,
          },
          {
            trackId: 102,
            trackName: 'No Preview Track',
            artistName: 'Test',
          },
        ],
      }),
    });

    const tracks = await searchLiveCatalog('Kesariya');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(tracks).toHaveLength(1);
    expect(tracks[0].name).toBe('Kesariya');
  });

  test('searchLiveCatalog throws clear error when response is not ok', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 503,
    });

    await expect(searchLiveCatalog('Arijit')).rejects.toThrow('status 503');
  });
});
