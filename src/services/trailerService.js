import { getMovieVideos, peekMovieVideos } from "./tmdb";

const VIDEO_TYPE_PRIORITY = {
  Trailer: 1,
  Teaser: 2,
  Clip: 3,
  Featurette: 4,
};

const PROVIDER_EMBED_BUILDERS = {
  YouTube: (key) =>
    `https://www.youtube.com/embed/${encodeURIComponent(
      key
    )}?enablejsapi=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`,
};

/**
 * Fetch available video metadata for a movie from TMDB:
 * GET /movie/{movie_id}/videos
 */
export const fetchMovieVideos = async (movieId, signal) => {
  if (!movieId) return [];
  return getMovieVideos(movieId, signal);
};

/**
 * Select the single best trailer from TMDB video results.
 * Priority:
 * 1. Authorized supported provider (e.g. YouTube) with valid key
 * 2. Video type (Trailer > Teaser > other)
 * 3. Official status (official === true preferred)
 * 4. English language (iso_639_1 === "en" preferred)
 * 5. Highest available video resolution (`size`, e.g. 2160 > 1440 > 1080 > 720)
 */
export const selectBestTrailer = (
  videos = [],
  supportedProviders = Object.keys(PROVIDER_EMBED_BUILDERS)
) => {
  if (!Array.isArray(videos) || videos.length === 0) return null;

  const supportedSet = new Set(supportedProviders);
  const candidates = videos.filter(
    (video) =>
      video &&
      typeof video.key === "string" &&
      video.key.trim().length > 0 &&
      supportedSet.has(video.site)
  );

  if (candidates.length === 0) return null;

  const scoreVideo = (video) => {
    const typeRank = VIDEO_TYPE_PRIORITY[video.type] ?? 99;
    const isOfficial = video.official === true ? 0 : 1;
    const isEnglish = video.iso_639_1 === "en" ? 0 : 1;
    const resolution = typeof video.size === "number" ? video.size : 0;
    const publishedTime = video.published_at
      ? Date.parse(video.published_at) || 0
      : 0;

    return { typeRank, isOfficial, isEnglish, resolution, publishedTime };
  };

  const sorted = [...candidates].sort((a, b) => {
    const sa = scoreVideo(a);
    const sb = scoreVideo(b);

    // 1. Prioritize Trailer before Teaser / others
    if (sa.typeRank !== sb.typeRank) return sa.typeRank - sb.typeRank;
    // 2. Prefer official === true
    if (sa.isOfficial !== sb.isOfficial) return sa.isOfficial - sb.isOfficial;
    // 3. Prefer English-language trailers
    if (sa.isEnglish !== sb.isEnglish) return sa.isEnglish - sb.isEnglish;
    // 4. Prefer highest resolution (size)
    if (sa.resolution !== sb.resolution) return sb.resolution - sa.resolution;
    // 5. Tie-break by newest publish date
    return sb.publishedTime - sa.publishedTime;
  });

  return sorted[0] || null;
};

/**
 * Construct a provider embed URL from TMDB `site` and `key` fields.
 * Returns null if the provider is unsupported or data is invalid.
 */
export const getTrailerUrl = (video) => {
  if (!video || typeof video.key !== "string" || !video.key.trim()) {
    return null;
  }
  const builder = PROVIDER_EMBED_BUILDERS[video.site];
  if (typeof builder !== "function") return null;
  return builder(video.key.trim());
};

/**
 * Fetch videos from TMDB for `movieId`, select the best trailer,
 * and resolve its embed URL + metadata.
 */
export const getMovieTrailer = async (movieId, signal) => {
  const videos = await fetchMovieVideos(movieId, signal);
  const video = selectBestTrailer(videos);
  const embedUrl = getTrailerUrl(video);

  return {
    video,
    embedUrl,
    site: video?.site || null,
    key: video?.key || null,
    videos,
  };
};

export const peekMovieTrailer = (movieId) => {
  if (!movieId) return null;
  const videos = peekMovieVideos(movieId);
  if (!videos) return null;
  const video = selectBestTrailer(videos);
  const embedUrl = getTrailerUrl(video);

  return {
    video,
    embedUrl,
    site: video?.site || null,
    key: video?.key || null,
    videos,
    failed: false,
  };
};
