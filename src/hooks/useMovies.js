import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  discoverMovies,
  getGenres,
  getPopularMovies,
  getUpcomingMovies,
  searchMovies,
} from "../services/tmdb";
import { MOVIE_GENRES, normalizeMovie } from "../utils/helpers";

const useMovies = ({
  mode = "discover",
  searchQuery = "",
  genreId = "",
  sortBy = "popularity.desc",
  page = 1,
} = {}) => {
  const [rawMovies, setRawMovies] = useState([]);
  const [genres, setGenres] = useState(MOVIE_GENRES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const lastRequestKeyRef = useRef("");

  const genreMap = useMemo(() => {
    const map = {};
    genres.forEach((g) => {
      map[g.id] = g.name;
    });
    return map;
  }, [genres]);

  useEffect(() => {
    const controller = new AbortController();

    getGenres(controller.signal)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setGenres(list);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const retry = useCallback(() => {
    lastRequestKeyRef.current = "";
    setRefreshTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const requestKey = JSON.stringify({
      mode,
      searchQuery,
      genreId,
      sortBy,
      page,
      refreshTick,
    });

    if (lastRequestKeyRef.current === requestKey) return undefined;
    lastRequestKeyRef.current = requestKey;

    const controller = new AbortController();

    const loadMovies = async () => {
      try {
        setLoading(true);
        setError(null);

        const trimmed = searchQuery.trim();
        let data;

        if (mode === "search") {
          if (!trimmed) {
            setRawMovies([]);
            setTotalPages(1);
            setTotalResults(0);
            setLoading(false);
            return;
          }
          data = await searchMovies(trimmed, page, controller.signal);
        } else if (mode === "upcoming") {
          if (trimmed) {
            data = await searchMovies(trimmed, page, controller.signal);
          } else if (genreId || sortBy !== "primary_release_date.asc") {
            const today = new Date().toISOString().slice(0, 10);
            const params = {
              page,
              sort_by: sortBy || "primary_release_date.asc",
              "primary_release_date.gte": today,
            };
            if (genreId) params.with_genres = genreId;
            data = await discoverMovies(params, controller.signal);
          } else {
            data = await getUpcomingMovies(page, controller.signal);
          }
        } else if (trimmed) {
          data = await searchMovies(trimmed, page, controller.signal);
        } else if (!genreId && sortBy === "popularity.desc") {
          // Immediately load popular movies when entering /movies with default filters
          data = await getPopularMovies(page, controller.signal);
        } else {
          const params = {
            page,
            sort_by: sortBy || "popularity.desc",
          };
          if (genreId) params.with_genres = genreId;
          if (sortBy === "vote_average.desc") {
            params["vote_count.gte"] = 200;
          }
          if (sortBy === "primary_release_date.desc") {
            params["primary_release_date.lte"] = new Date()
              .toISOString()
              .slice(0, 10);
          }
          data = await discoverMovies(params, controller.signal);
        }

        if (controller.signal.aborted) return;

        let results = data?.results || [];

        // Apply secondary filters client-side when TMDB /search/movie is active
        if (trimmed && mode !== "search") {
          if (genreId) {
            const numericGenre = Number(genreId);
            results = results.filter((m) =>
              (m.genre_ids || []).includes(numericGenre)
            );
          }
          if (mode === "upcoming") {
            const today = new Date().toISOString().slice(0, 10);
            results = results.filter(
              (m) => !m.release_date || m.release_date >= today
            );
          }
          if (sortBy === "vote_average.desc") {
            results = [...results].sort(
              (a, b) => (b.vote_average || 0) - (a.vote_average || 0)
            );
          } else if (sortBy === "primary_release_date.desc") {
            results = [...results].sort((a, b) =>
              (b.release_date || "").localeCompare(a.release_date || "")
            );
          } else if (sortBy === "primary_release_date.asc") {
            results = [...results].sort((a, b) =>
              (a.release_date || "9999").localeCompare(b.release_date || "9999")
            );
          } else if (sortBy === "original_title.asc") {
            results = [...results].sort((a, b) =>
              (a.title || "").localeCompare(b.title || "")
            );
          }
        }

        setRawMovies(results);
        setTotalPages(Math.min(data?.total_pages || 1, 500));
        setTotalResults(data?.total_results || results.length);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          lastRequestKeyRef.current = "";
          return;
        }
        lastRequestKeyRef.current = "";
        setError("Failed to fetch movies from TMDB. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadMovies();
    return () => controller.abort();
  }, [mode, searchQuery, genreId, sortBy, page, refreshTick]);

  const movies = useMemo(
    () => rawMovies.map((item) => normalizeMovie(item, genreMap)),
    [rawMovies, genreMap]
  );

  return {
    movies,
    genres,
    loading,
    error,
    totalPages,
    totalResults,
    retry,
  };
};

export default useMovies;
