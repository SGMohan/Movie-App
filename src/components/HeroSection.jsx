import { memo, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiStar,
} from "react-icons/fi";
import { getMovieDetails, prefetchMovieData } from "../services/tmdb";
import {
  extractCertification,
  formatRating,
  formatRuntime,
} from "../utils/helpers";
import { shouldAvoidPrefetch } from "../utils/network";
import SkeletonLoader from "./SkeletonLoader";

const HeroSection = memo(({ movies = [], loading = false }) => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [detailsMap, setDetailsMap] = useState({});

  const featuredList = movies.filter((m) => m.backdrop).slice(0, 6);
  const safeIndex =
    featuredList.length > 0 ? currentIndex % featuredList.length : 0;
  const currentMovie = featuredList[safeIndex] || null;

  const nextSlide = useCallback(() => {
    if (featuredList.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % featuredList.length);
  }, [featuredList.length]);

  const prevSlide = useCallback(() => {
    if (featuredList.length <= 1) return;
    setCurrentIndex((prev) =>
      prev === 0 ? featuredList.length - 1 : prev - 1
    );
  }, [featuredList.length]);

  // Auto-advance featured movies every 6.5s
  useEffect(() => {
    if (isPaused || featuredList.length <= 1) return undefined;
    const timer = setInterval(nextSlide, 6500);
    return () => clearInterval(timer);
  }, [isPaused, featuredList.length, nextSlide]);

  // Enrich active hero slide with runtime and certification
  useEffect(() => {
    if (!currentMovie || detailsMap[currentMovie.id]) return undefined;
    const controller = new AbortController();

    getMovieDetails(currentMovie.id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setDetailsMap((prev) => ({
          ...prev,
          [currentMovie.id]: {
            runtime: formatRuntime(data?.runtime),
            certification: extractCertification(data?.release_dates),
          },
        }));
      })
      .catch(() => {});

    return () => controller.abort();
  }, [currentMovie, detailsMap]);

  if (loading && featuredList.length === 0) {
    return <SkeletonLoader variant="hero" />;
  }

  if (!currentMovie) return null;

  const extra = detailsMap[currentMovie.id] || {};
  const scorePercent = currentMovie.rating
    ? Math.round(currentMovie.rating * 10)
    : null;

  const handleWatchTrailer = () => {
    navigate(`/movie/${currentMovie.id}?autoplayTrailer=true`);
  };

  const handlePrefetchActive = () => {
    if (currentMovie && !shouldAvoidPrefetch()) {
      prefetchMovieData(currentMovie.id);
    }
  };

  const nextIndex =
    featuredList.length > 0 ? (safeIndex + 1) % featuredList.length : 0;

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-[580px] h-[88vh] sm:h-screen max-h-[960px] w-full overflow-hidden bg-[#080808]"
    >
      {/* Full-Width Backdrop Carousel */}
      <div
        className="flex h-full w-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {featuredList.map((movie, idx) => {
          const isCurrentOrAdjacent = idx === safeIndex || idx === nextIndex;
          return (
            <div key={movie.id} className="relative h-full w-full shrink-0">
              <img
                src={movie.backdropHero || movie.backdrop}
                alt={movie.title}
                loading={isCurrentOrAdjacent ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={idx === 0 ? "high" : "auto"}
                className="h-full w-full object-cover object-center lg:object-[72%_center] brightness-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/80 via-45% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/20 to-[#080808]/60" />
            </div>
          );
        })}
      </div>

      {/* Left Information Panel */}
      <div className="absolute inset-0 z-10 flex items-center pt-16 sm:pt-24">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl space-y-4 sm:space-y-5 animate-fadeIn" key={currentMovie.id}>
            {/* Movie Title */}
            <h1 className="font-playfair text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] text-white tracking-tight">
              {currentMovie.title}
            </h1>

            {/* Year, Runtime, Certification, Rating */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-medium text-[#A0A0A0]">
              <span className="text-white">{currentMovie.year}</span>
              {extra.runtime && (
                <>
                  <span>&bull;</span>
                  <span>{extra.runtime}</span>
                </>
              )}
              {extra.certification && (
                <>
                  <span>&bull;</span>
                  <span className="rounded border border-white/25 px-2 py-0.5 text-[11px] text-white">
                    {extra.certification}
                  </span>
                </>
              )}
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                <FiStar className="fill-current text-xs" />
                {formatRating(currentMovie.rating)}
              </span>
            </div>

            {/* Overview */}
            <p className="text-sm sm:text-base leading-relaxed text-gray-300 line-clamp-3">
              {currentMovie.overview}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleWatchTrailer}
                onMouseEnter={handlePrefetchActive}
                onFocus={handlePrefetchActive}
                className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded bg-[#D00000] hover:bg-[#b00000] text-white text-xs font-semibold uppercase tracking-[0.15em] shadow-lg shadow-[#D00000]/30 transition cursor-pointer"
              >
                <FiPlay className="text-sm" />
                <span>Watch Trailer</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(`/movie/${currentMovie.id}`)}
                onMouseEnter={handlePrefetchActive}
                onFocus={handlePrefetchActive}
                className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-semibold uppercase tracking-[0.15em] backdrop-blur-sm transition cursor-pointer"
              >
                <span>View Details</span>
                <FiArrowRight className="text-sm" />
              </button>
            </div>

            {/* Editorial Score Strip */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 max-w-xs pt-2 sm:pt-3">
              <div>
                <p className="font-playfair text-xl sm:text-3xl font-bold text-white">
                  {formatRating(currentMovie.rating)}
                </p>
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#A0A0A0] mt-0.5">
                  TMDB Score
                </p>
              </div>
              {scorePercent && (
                <div>
                  <p className="font-playfair text-xl sm:text-3xl font-bold text-white">
                    {scorePercent}%
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-[#A0A0A0] mt-0.5">
                    Rating
                  </p>
                </div>
              )}
              <div>
                <p className="font-playfair text-xl sm:text-3xl font-bold text-white">
                  {currentMovie.voteCount
                    ? currentMovie.voteCount >= 1000
                      ? `${(currentMovie.voteCount / 1000).toFixed(1)}K`
                      : currentMovie.voteCount
                    : "—"}
                </p>
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#A0A0A0] mt-0.5">
                  Votes
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Previous / Dots / Next Controls */}
      {featuredList.length > 1 && (
        <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous featured movie"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white hover:border-[#D00000] transition cursor-pointer"
          >
            <FiChevronLeft />
          </button>

          <div className="flex items-center gap-2">
            {featuredList.map((movie, idx) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Select ${movie.title}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex
                    ? "w-6 bg-[#D00000]"
                    : "w-2 bg-white/35 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next featured movie"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white hover:border-[#D00000] transition cursor-pointer"
          >
            <FiChevronRight />
          </button>
        </div>
      )}
    </section>
  );
});

HeroSection.displayName = "HeroSection";

HeroSection.propTypes = {
  movies: PropTypes.array,
  loading: PropTypes.bool,
};

export default HeroSection;
