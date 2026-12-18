import axios from "axios";

const TMDB_BASE_URL =
  import.meta.env.VITE_TMDB_BASE_URL || "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL =
  import.meta.env.VITE_TMDB_IMAGE_BASE_URL || "https://image.tmdb.org/t/p";
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_READ_ACCESS_TOKEN = import.meta.env.VITE_TMDB_READ_ACCESS_TOKEN;

export const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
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

let cachedGenres = null;
let cachedLanguages = null;

const FEATURED_LANG_CODES = [
  "en",
  "ta",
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

export const getImageUrl = (path, size = "w500") => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
};

export const getGenres = async (signal) => {
  if (cachedGenres) return cachedGenres;
  const { data } = await tmdbClient.get("/genre/movie/list", {
    params: { language: "en-US" },
    signal,
  });
  cachedGenres = data?.genres || [];
  return cachedGenres;
};

export const getLanguages = async (signal) => {
  if (cachedLanguages) return cachedLanguages;
  const { data } = await tmdbClient.get("/configuration/languages", { signal });
  const valid = (data || []).filter(
    (item) => item.iso_639_1 && item.iso_639_1 !== "xx" && item.english_name
  );

  const featuredSet = new Set(FEATURED_LANG_CODES);
  const featured = FEATURED_LANG_CODES.map((code) =>
    valid.find((item) => item.iso_639_1 === code)
  ).filter(Boolean);

  const others = valid
    .filter((item) => !featuredSet.has(item.iso_639_1))
    .sort((a, b) => a.english_name.localeCompare(b.english_name));

  cachedLanguages = [...featured, ...others];
  return cachedLanguages;
};

export const getTrendingMovies = async (page = 1, signal) => {
  const { data } = await tmdbClient.get("/trending/movie/week", {
    params: { page },
    signal,
  });
  return data;
};

export const getPopularMovies = async (page = 1, signal) => {
  const { data } = await tmdbClient.get("/movie/popular", {
    params: { page },
    signal,
  });
  return data;
};

export const getTopRatedMovies = async (page = 1, signal) => {
  const { data } = await tmdbClient.get("/movie/top_rated", {
    params: { page },
    signal,
  });
  return data;
};

export const getUpcomingMovies = async (page = 1, signal) => {
  const { data } = await tmdbClient.get("/movie/upcoming", {
    params: { page },
    signal,
  });
  return data;
};

export const discoverMovies = async (params = {}, signal) => {
  const { data } = await tmdbClient.get("/discover/movie", {
    params: { include_adult: false, ...params },
    signal,
  });
  return data;
};

export const searchMovies = async (query, page = 1, signal) => {
  const { data } = await tmdbClient.get("/search/movie", {
    params: { query, include_adult: false, page },
    signal,
  });
  return data;
};

export const getMovieDetails = async (movieId, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}`, {
    params: {
      append_to_response:
        "credits,recommendations,similar,release_dates,alternative_titles",
    },
    signal,
  });
  return data;
};

export const getMovieVideos = async (movieId, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}/videos`, {
    signal,
  });
  return data?.results || [];
};

export const getMovieCredits = async (movieId, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}/credits`, {
    signal,
  });
  return data;
};

export const getMovieImages = async (movieId, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}/images`, {
    params: {
      include_image_language: "en,null",
    },
    signal,
  });
  return data?.backdrops || [];
};

export const getSimilarMovies = async (movieId, page = 1, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}/similar`, {
    params: { page },
    signal,
  });
  return data;
};

export const getMovieRecommendations = async (movieId, page = 1, signal) => {
  const { data } = await tmdbClient.get(`/movie/${movieId}/recommendations`, {
    params: { page },
    signal,
  });
  return data;
};
