import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  discoverMovies,
  getGenres,
  getPopularMovies,
  getUpcomingMovies,
  peekCachedValue,
  searchMovies,
} from "../services/tmdb";
import { MOVIE_GENRES, normalizeMovie } from "../utils/helpers";
import { getFriendlyNetworkError, isCancelError } from "../utils/network";

const peekMoviesCache = ({ mode, searchQuery, genreId, sortBy, page }) => {
  const trimmed = searchQuery.trim();
  if (mode === "search") {
    return trimmed
      ? peekCachedValue("/search/movie", {
          query: trimmed,
          include_adult: false,
          page,
        })
      : { results: [], total_pages: 1, total_results: 0 };
  }
  if (mode === "upcoming" && !trimmed && !genreId && sortBy === "primary_release_date.asc") {
    return peekCachedValue("/movie/upcoming", { page });
  }
  if (mode !== "upcoming" && !trimmed && !genreId && sortBy === "popularity.desc") {
    return peekCachedValue("/movie/popular", { page });
  }
  return null;
};

const useMovies = ({
  mode = "discover",
  searchQuery = "",
  genreId = "",
  sortBy = "popularity.desc",
  page = 1,
} = {}) => {
  const initialCached = peekMoviesCache({
    mode,
    searchQuery,
    genreId,
    sortBy,
    page,
  });

  const [rawMovies, setRawMovies] = useState(
    () => initialCached?.results || []
  );
  const [genres, setGenres] = useState(
    () => peekCachedValue("/genre/movie/list", { language: "en-US" }) || MOVIE_GENRES
  );
  const [loading, setLoading] = useState(() => !initialCached);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(() =>
    Math.min(initialCached?.total_pages || 1, 500)
  );
  const [totalResults, setTotalResults] = useState(
    () => initialCached?.total_results || initialCached?.results?.length || 0
  );
  const [refreshTick, setRefreshTick] = useState(0);

  const lastRequestKeyRef = useRef("");
  const errorRef = useRef(error);
  const rawMoviesCountRef = useRef(rawMovies.length);
  errorRef.current = error;
  rawMoviesCountRef.current = rawMovies.length;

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

  // Automatically recover when connectivity returns after an error
  useEffect(() => {
    const onOnline = () => {
      if (errorRef.current) {
        retry();
      }
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [retry]);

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

    const cachedSnapshot = peekMoviesCache({
      mode,
      searchQuery,
      genreId,
      sortBy,
      page,
    });
    if (cachedSnapshot && refreshTick === 0) {
      setRawMovies(cachedSnapshot.results || []);
      setTotalPages(Math.min(cachedSnapshot.total_pages || 1, 500));
      setTotalResults(
        cachedSnapshot.total_results || cachedSnapshot.results?.length || 0
      );
      setError(null);
      setLoading(false);
      setIsRefreshing(false);
      return () => controller.abort();
    }

    const loadMovies = async () => {
      try {
        const hasExistingItems = rawMoviesCountRef.current > 0;
        if (hasExistingItems) {
          setIsRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);

        const trimmed = searchQuery.trim();
        let data;

        if (mode === "search") {
          if (!trimmed) {
            setRawMovies([]);
            setTotalPages(1);
            setTotalResults(0);
            setLoading(false);
            setIsRefreshing(false);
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
        if (isCancelError(err)) {
          lastRequestKeyRef.current = "";
          return;
        }
        lastRequestKeyRef.current = "";
        setError(
          getFriendlyNetworkError(
            err,
            "Failed to fetch movies from TMDB. Please try again."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setIsRefreshing(false);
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
    isRefreshing,
    error,
    totalPages,
    totalResults,
    retry,
  };
};

export default useMovies;
