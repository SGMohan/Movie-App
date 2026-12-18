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
} from "../services/tmdb";
import { MOVIE_GENRES, normalizeMovie } from "../utils/helpers";

const Home = () => {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadHomeData = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAllSections = async () => {
      try {
        setLoading(true);
        setError(null);

        const [genresList, trendingRes, popularRes, topRatedRes, upcomingRes] =
          await Promise.all([
            getGenres(controller.signal).catch(() => MOVIE_GENRES),
            getTrendingMovies(1, controller.signal),
            getPopularMovies(1, controller.signal),
            getTopRatedMovies(1, controller.signal),
            getUpcomingMovies(1, controller.signal),
          ]);

        if (controller.signal.aborted) return;

        const genreMap = {};
        (genresList || MOVIE_GENRES).forEach((g) => {
          genreMap[g.id] = g.name;
        });

        setTrending(
          (trendingRes?.results || []).map((m) => normalizeMovie(m, genreMap))
        );
        setPopular(
          (popularRes?.results || []).map((m) => normalizeMovie(m, genreMap))
        );
        setTopRated(
          (topRatedRes?.results || []).map((m) => normalizeMovie(m, genreMap))
        );
        setUpcoming(
          (upcomingRes?.results || []).map((m) => normalizeMovie(m, genreMap))
        );
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }
        setError("Unable to load featured movies from TMDB right now.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAllSections();
    return () => controller.abort();
  }, [reloadTick]);

  return (
    <div className="bg-[#E8E8E8] dark:bg-[#080808] min-h-screen transition-colors duration-300">
      {error && trending.length === 0 ? (
        <div className="pt-28 pb-16 px-4">
          <ErrorMessage
            title="Unable to Reach TMDB"
            message={error}
            onRetry={loadHomeData}
          />
        </div>
      ) : (
        <>
          <HeroSection movies={trending} loading={loading} />

          <div className="py-4 sm:py-6 space-y-1">
            <MovieCarousel
              title="Trending Now"
              movies={trending}
              loading={loading}
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Popular Movies"
              movies={popular}
              loading={loading}
              viewAllTo="/movies"
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Top Rated"
              movies={topRated}
              loading={loading}
              cardVariant="landscape"
            />

            <MovieCarousel
              title="Coming Soon"
              movies={upcoming}
              loading={loading}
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
