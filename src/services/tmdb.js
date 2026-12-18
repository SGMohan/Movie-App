import axios from "axios";
import { isCancelError, trackSlowRequest } from "../utils/network";

const TMDB_BASE_URL =
  import.meta.env.VITE_TMDB_BASE_URL || "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL =
  import.meta.env.VITE_TMDB_IMAGE_BASE_URL || "https://image.tmdb.org/t/p";
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_READ_ACCESS_TOKEN = import.meta.env.VITE_TMDB_READ_ACCESS_TOKEN;

const REQUEST_TIMEOUT_MS = 10000;
const MAX_CACHE_ENTRIES = 120;
const SESSION_CACHE_PREFIX = "mt-cache:";

const TTL_STATIC_MS = 60 * 60 * 1000; // 1 hour (genres, languages)
const TTL_LIST_MS = 5 * 60 * 1000; // 5 minutes (trending, popular, discover)
const TTL_DETAILS_MS = 10 * 60 * 1000; // 10 minutes (details, images, videos)
const TTL_SEARCH_MS = 2 * 60 * 1000; // 2 minutes (search results)

export const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: "application/json",
    ...(TMDB_READ_ACCESS_TOKEN
      ? { Authorization: `Bearer ${TMDB_READ_ACCESS_TOKEN}` }
      : {}),
  },
  params: {
    ...(TMDB_API_KEY ? { api_key: TMDB_API_KEY } : {}),
  },
});

const memoryCache = new Map();
const inflightRequests = new Map();

const FEATURED_LANG_CODES = [
  "ta",
  "en",
  "hi",
  "te",
  "ml",
  "kn",
  "ko",
  "ja",
  "zh",
  "es",
  "fr",
  "de",
  "it",
  "ar",
  "pt",
];

const buildCacheKey = (url, params = {}) => {
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return entries.length > 0 ? `${url}?${JSON.stringify(entries)}` : url;
};

const writeCache = (key, data, ttlMs, persist = false) => {
  if (memoryCache.has(key)) {
    memoryCache.delete(key);
  } else if (memoryCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }

  const record = {
    data,
    expiresAt: Date.now() + ttlMs,
    savedAt: Date.now(),
  };
  memoryCache.set(key, record);

  if (persist && typeof sessionStorage !== "undefined") {
    try {
      sessionStorage.setItem(`${SESSION_CACHE_PREFIX}${key}`, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }
};

const readCacheRecord = (key, { allowStale = false } = {}) => {
  let record = memoryCache.get(key);

  if (!record && typeof sessionStorage !== "undefined") {
    try {
      const raw = sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${key}`);
      if (raw) {
        record = JSON.parse(raw);
        if (record && record.data !== undefined) {
          memoryCache.set(key, record);
        }
      }
    } catch {
      // Ignore corrupted sessionStorage cache
    }
  }

  if (!record) return null;
  if (!allowStale && Date.now() > record.expiresAt) return null;
  return record;
};

const isRetryableError = (err) => {
  if (isCancelError(err)) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  if (!err?.response) return true; // Network failure or ECONNABORTED timeout
  const status = err.response.status;
  return status === 408 || status === 429 || status >= 500;
};

const waitWithSignal = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortErr = new Error("Request aborted");
      abortErr.name = "CanceledError";
      abortErr.code = "ERR_CANCELED";
      reject(abortErr);
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      const abortErr = new Error("Request aborted");
      abortErr.name = "CanceledError";
      abortErr.code = "ERR_CANCELED";
      reject(abortErr);
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });

const raceWithAbort = (promise, signal, onSubscriberCancel) => {
  if (!signal) return promise;

  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      onSubscriberCancel?.();
      const abortErr = new Error("Request aborted");
      abortErr.name = "CanceledError";
      abortErr.code = "ERR_CANCELED";
      reject(abortErr);
      return;
    }

    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      onSubscriberCancel?.();
      const abortErr = new Error("Request aborted");
      abortErr.name = "CanceledError";
      abortErr.code = "ERR_CANCELED";
      reject(abortErr);
    };

    signal.addEventListener("abort", onAbort, { once: true });

    promise.then(
      (val) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener("abort", onAbort);
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener("abort", onAbort);
        reject(err);
      }
    );
  });
};

const cachedGet = async (
  url,
  {
    params = {},
    signal,
    ttlMs = TTL_LIST_MS,
    persist = true,
    retries = 2,
    transform,
  } = {}
) => {
  const key = buildCacheKey(url, params);
  const fresh = readCacheRecord(key);
  if (fresh) {
    return fresh.data;
  }

  let entry = inflightRequests.get(key);
  if (!entry) {
    const internalController = new AbortController();
    const requestPromise = (async () => {
      const stopTracking = trackSlowRequest(2400);
      let attempt = 0;

      try {
        while (true) {
          try {
            const { data } = await tmdbClient.get(url, {
              params,
              signal: internalController.signal,
            });
            const resolved = transform ? transform(data) : data;
            writeCache(key, resolved, ttlMs, persist);
            return resolved;
          } catch (err) {
            if (attempt < retries && isRetryableError(err)) {
              attempt += 1;
              const backoffMs = attempt === 1 ? 350 : 850;
              await waitWithSignal(backoffMs, internalController.signal);
              continue;
            }

            // Fallback to stale cached copy when offline or temporarily unreachable
            const stale = readCacheRecord(key, { allowStale: true });
            if (stale && !isCancelError(err)) {
              return stale.data;
            }
            throw err;
          }
        }
      } finally {
        stopTracking();
        inflightRequests.delete(key);
      }
    })();

    entry = {
      promise: requestPromise,
      controller: internalController,
      subscribers: 0,
    };
    inflightRequests.set(key, entry);
  }

  entry.subscribers += 1;
  return raceWithAbort(entry.promise, signal, () => {
    entry.subscribers -= 1;
    if (entry.subscribers <= 0) {
      entry.controller.abort();
      inflightRequests.delete(key);
    }
  });
};

export const peekCachedValue = (url, params = {}, { allowStale = false } = {}) => {
  const key = buildCacheKey(url, params);
  return readCacheRecord(key, { allowStale })?.data ?? null;
};

export const getImageUrl = (path, size = "w500") => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
};

export const getGenres = (signal) =>
  cachedGet("/genre/movie/list", {
    params: { language: "en-US" },
    signal,
    ttlMs: TTL_STATIC_MS,
    persist: true,
    transform: (data) => data?.genres || [],
  });

export const getLanguages = (signal) =>
  cachedGet("/configuration/languages", {
    signal,
    ttlMs: TTL_STATIC_MS,
    persist: true,
    transform: (data) => {
      const valid = (data || []).filter(
        (item) => item.iso_639_1 && item.iso_639_1 !== "xx" && item.english_name
      );
      const langByCode = new Map(valid.map((item) => [item.iso_639_1, item]));
      const featuredSet = new Set(FEATURED_LANG_CODES);

      const featured = FEATURED_LANG_CODES.map((code) =>
        langByCode.get(code)
      ).filter(Boolean);

      const others = valid
        .filter((item) => !featuredSet.has(item.iso_639_1))
        .sort((a, b) => a.english_name.localeCompare(b.english_name));

      return [...featured, ...others];
    },
  });

export const getTrendingMovies = (page = 1, signal) =>
  cachedGet("/trending/movie/week", {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: page === 1,
  });

export const getPopularMovies = (page = 1, signal) =>
  cachedGet("/movie/popular", {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: page === 1,
  });

export const getTopRatedMovies = (page = 1, signal) =>
  cachedGet("/movie/top_rated", {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: page === 1,
  });

export const getUpcomingMovies = (page = 1, signal) =>
  cachedGet("/movie/upcoming", {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: page === 1,
  });

export const discoverMovies = (params = {}, signal) =>
  cachedGet("/discover/movie", {
    params: { include_adult: false, ...params },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: Number(params.page || 1) === 1,
  });

export const searchMovies = (query, page = 1, signal) =>
  cachedGet("/search/movie", {
    params: { query, include_adult: false, page },
    signal,
    ttlMs: TTL_SEARCH_MS,
    persist: false,
    retries: 1,
  });

export const getMovieDetails = (movieId, signal) =>
  cachedGet(`/movie/${movieId}`, {
    params: {
      append_to_response: "credits,similar,release_dates",
    },
    signal,
    ttlMs: TTL_DETAILS_MS,
    persist: true,
  });

export const peekMovieDetails = (movieId) =>
  peekCachedValue(
    `/movie/${movieId}`,
    { append_to_response: "credits,similar,release_dates" },
    { allowStale: true }
  );

export const getMovieVideos = (movieId, signal) =>
  cachedGet(`/movie/${movieId}/videos`, {
    signal,
    ttlMs: TTL_DETAILS_MS,
    persist: true,
    transform: (data) => (Array.isArray(data?.results) ? data.results : []),
  });

export const peekMovieVideos = (movieId) =>
  peekCachedValue(`/movie/${movieId}/videos`, {}, { allowStale: true });

export const getMovieImages = (movieId, signal) =>
  cachedGet(`/movie/${movieId}/images`, {
    params: {
      include_image_language: "en,null",
    },
    signal,
    ttlMs: TTL_DETAILS_MS,
    persist: true,
    transform: (data) => data?.backdrops || [],
  });

export const peekMovieImages = (movieId) =>
  peekCachedValue(
    `/movie/${movieId}/images`,
    { include_image_language: "en,null" },
    { allowStale: true }
  );

export const getMovieCredits = (movieId, signal) =>
  cachedGet(`/movie/${movieId}/credits`, {
    signal,
    ttlMs: TTL_DETAILS_MS,
    persist: false,
  });

export const getSimilarMovies = (movieId, page = 1, signal) =>
  cachedGet(`/movie/${movieId}/similar`, {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: false,
  });

export const getMovieRecommendations = (movieId, page = 1, signal) =>
  cachedGet(`/movie/${movieId}/recommendations`, {
    params: { page },
    signal,
    ttlMs: TTL_LIST_MS,
    persist: false,
  });

/**
 * Lightly pre-warms details + videos cache for a movie card when hovered/focused
 * on fast connections so navigating to /movie/:id feels instantaneous.
 */
export const prefetchMovieData = (movieId) => {
  if (!movieId) return;
  if (!peekMovieDetails(movieId)) {
    getMovieDetails(movieId).catch(() => {});
  }
  if (!peekMovieVideos(movieId)) {
    getMovieVideos(movieId).catch(() => {});
  }
};
