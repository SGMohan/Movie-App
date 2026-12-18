import { useCallback, useEffect, useState } from "react";
import HeroSection from "../components/HeroSection";
import MovieCarousel from "../components/MovieCarousel";
import ErrorMessage from "../components/ErrorMessage";
import {
  getGenres,
  getPopularMovies,
  getTopRatedMovies,
  getTrendingMovies,
  getUpcomingMovies,
  peekCachedValue,
} from "../services/tmdb";
import { MOVIE_GENRES, normalizeMovie } from "../utils/helpers";
import { getFriendlyNetworkError, isCancelError } from "../utils/network";

const buildGenreMap = (genresList) => {
  const map = {};
  (genresList || MOVIE_GENRES).forEach((g) => {
    map[g.id] = g.name;
  });
  return map;
};

const readInitialSection = (url, params, genreMap) => {
  const cached = peekCachedValue(url, params, { allowStale: true });
  return (cached?.results || []).map((m) => normalizeMovie(m, genreMap));
};

const Home = () => {
  const initialGenres =
    peekCachedValue("/genre/movie/list", { language: "en-US" }, { allowStale: true }) ||
    MOVIE_GENRES;
  const initialGenreMap = buildGenreMap(initialGenres);

  const [trending, setTrending] = useState(() =>
    readInitialSection("/trending/movie/week", { page: 1 }, initialGenreMap)
  );
  const [popular, setPopular] = useState(() =>
    readInitialSection("/movie/popular", { page: 1 }, initialGenreMap)
  );
  const [topRated, setTopRated] = useState(() =>
    readInitialSection("/movie/top_rated", { page: 1 }, initialGenreMap)
  );
  const [upcoming, setUpcoming] = useState(() =>
    readInitialSection("/movie/upcoming", { page: 1 }, initialGenreMap)
  );
  const [loading, setLoading] = useState(() => trending.length === 0);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadHomeData = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const onOnline = () => {
      if (error || trending.length === 0) {
        loadHomeData();
      }
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [error, trending.length, loadHomeData]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAllSections = async () => {
      try {
        if (trending.length === 0) {
          setLoading(true);
        }
        setError(null);

        const [genresRes, trendingRes, popularRes, topRatedRes, upcomingRes] =
          await Promise.allSettled([
            getGenres(controller.signal),
            getTrendingMovies(1, controller.signal),
            getPopularMovies(1, controller.signal),
            getTopRatedMovies(1, controller.signal),
            getUpcomingMovies(1, controller.signal),
          ]);

        if (controller.signal.aborted) return;

        const genresList =
          genresRes.status === "fulfilled" ? genresRes.value : MOVIE_GENRES;
        const genreMap = buildGenreMap(genresList);

        let successCount = 0;

        if (trendingRes.status === "fulfilled") {
          setTrending(
            (trendingRes.value?.results || []).map((m) =>
              normalizeMovie(m, genreMap)
            )
          );
          successCount += 1;
        }
        if (popularRes.status === "fulfilled") {
          setPopular(
            (popularRes.value?.results || []).map((m) =>
              normalizeMovie(m, genreMap)
            )
          );
          successCount += 1;
        }
        if (topRatedRes.status === "fulfilled") {
          setTopRated(
            (topRatedRes.value?.results || []).map((m) =>
              normalizeMovie(m, genreMap)
            )
          );
          successCount += 1;
        }
        if (upcomingRes.status === "fulfilled") {
          setUpcoming(
            (upcomingRes.value?.results || []).map((m) =>
              normalizeMovie(m, genreMap)
            )
          );
          successCount += 1;
        }

        if (successCount === 0) {
          const firstFailure = [
            trendingRes,
            popularRes,
            topRatedRes,
            upcomingRes,
          ].find((r) => r.status === "rejected");
          if (firstFailure && !isCancelError(firstFailure.reason)) {
            setError(
              getFriendlyNetworkError(
                firstFailure.reason,
                "Unable to load featured movies from TMDB right now."
              )
            );
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAllSections();
    return () => controller.abort();
  }, [reloadTick]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasAnyContent =
    trending.length > 0 ||
    popular.length > 0 ||
    topRated.length > 0 ||
    upcoming.length > 0;

  return (
    <div className="bg-[#E8E8E8] dark:bg-[#080808] min-h-screen transition-colors duration-300">
      {error && !hasAnyContent ? (
        <div className="pt-28 pb-16 px-4">
          <ErrorMessage
            title="Unable to Reach TMDB"
            message={error}
            onRetry={loadHomeData}
          />
        </div>
      ) : (
        <>
          <HeroSection movies={trending} loading={loading && trending.length === 0} />

          <div className="py-4 sm:py-6 space-y-1">
            <MovieCarousel
              title="Trending Now"
              movies={trending}
              loading={loading && trending.length === 0}
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Popular Movies"
              movies={popular}
              loading={loading && popular.length === 0}
              viewAllTo="/movies"
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Top Rated"
              movies={topRated}
              loading={loading && topRated.length === 0}
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Coming Soon"
              movies={upcoming}
              loading={loading && upcoming.length === 0}
              viewAllTo="/upcoming"
              showReleaseDate
              cardVariant="landscape"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
