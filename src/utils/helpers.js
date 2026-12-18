import { getImageUrl } from "../services/tmdb";
import { selectBestTrailer } from "../services/trailerService";

export const MOVIE_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
];

export const formatYear = (dateStr) => {
  if (!dateStr) return "TBA";
  return String(dateStr).slice(0, 4);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "TBA";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatRuntime = (minutes) => {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
};

export const formatCurrency = (amount) => {
  if (!amount || amount <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatRating = (voteAverage) => {
  if (typeof voteAverage !== "number" || voteAverage <= 0) return "N/A";
  return voteAverage.toFixed(1);
};

export const extractCertification = (releaseDatesData) => {
  const results = releaseDatesData?.results || [];
  const preferredCountries = ["US", "GB", "IN"];

  for (const country of preferredCountries) {
    const entry = results.find((item) => item.iso_3166_1 === country);
    const cert = entry?.release_dates?.find((r) => r.certification?.trim())
      ?.certification;
    if (cert) return cert.trim();
  }

  for (const entry of results) {
    const cert = entry?.release_dates?.find((r) => r.certification?.trim())
      ?.certification;
    if (cert) return cert.trim();
  }

  return null;
};

export const findBestTrailer = (videos = []) => selectBestTrailer(videos);

export const normalizeMovie = (movie, genreMap = {}) => {
  const genreNames = (movie.genre_ids || [])
    .map((id) => genreMap[id])
    .filter(Boolean);

  return {
    id: movie.id,
    title: movie.title || movie.original_title || "Untitled",
    originalTitle: movie.original_title || movie.title,
    year: formatYear(movie.release_date),
    releaseDate: movie.release_date || "",
    overview: movie.overview || "",
    poster: getImageUrl(movie.poster_path, "w500"),
    backdrop: getImageUrl(movie.backdrop_path, "original"),
    backdropHero: getImageUrl(movie.backdrop_path, "w1280"),
    backdropCard: getImageUrl(movie.backdrop_path, "w780"),
    rating:
      typeof movie.vote_average === "number" && movie.vote_average > 0
        ? Number(movie.vote_average.toFixed(1))
        : null,
    voteCount: movie.vote_count || 0,
    popularity: movie.popularity || 0,
    genreIds: movie.genre_ids || [],
    genres: genreNames,
    language: movie.original_language || "",
  };
};
