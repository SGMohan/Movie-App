import { memo, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import MovieCard from "./MovieCard";
import LandscapeMovieCard from "./LandscapeMovieCard";
import SkeletonLoader from "./SkeletonLoader";

const MovieCarousel = memo(({
  title,
  movies = [],
  loading = false,
  viewAllTo,
  showReleaseDate = false,
  cardVariant = "portrait",
}) => {
  const trackRef = useRef(null);
  const isLandscape = cardVariant === "landscape";

  const scrollByAmount = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(trackRef.current.clientWidth * 0.75, 320);
    trackRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (!loading && movies.length === 0) return null;

  return (
    <section className="py-7 sm:py-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-[#D00000]" />
            <h2 className="font-playfair text-xl sm:text-2xl md:text-3xl font-bold tracking-wide text-[#181818] dark:text-white uppercase">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount("left")}
                aria-label={`Scroll ${title} left`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C5C5C5] dark:border-white/15 bg-[#F0F0F0] dark:bg-[#151515] text-[#181818] dark:text-white hover:border-[#D00000] transition cursor-pointer"
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount("right")}
                aria-label={`Scroll ${title} right`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C5C5C5] dark:border-white/15 bg-[#F0F0F0] dark:bg-[#151515] text-[#181818] dark:text-white hover:border-[#D00000] transition cursor-pointer"
              >
                <FiChevronRight />
              </button>
            </div>

            {viewAllTo && (
              <Link
                to={viewAllTo}
                className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-[#C5C5C5] dark:border-white/15 bg-[#F0F0F0] dark:bg-[#151515] text-xs font-semibold uppercase tracking-wider text-[#181818] dark:text-white hover:border-[#D00000] hover:text-[#D00000] transition"
              >
                <span>View All</span>
              </Link>
            )}
          </div>
        </div>

        {/* Carousel Track */}
        {loading ? (
          isLandscape ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-[240px] sm:w-[270px] md:w-[300px] lg:w-[320px] shrink-0 aspect-video rounded-xl bg-[#DEDEDE] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/[0.08] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <SkeletonLoader count={7} variant="row" />
          )
        ) : (
          <div
            ref={trackRef}
            className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2"
          >
            {movies.map((movie) => (
              <div
                key={movie.id}
                className={
                  isLandscape
                    ? "w-[235px] sm:w-[270px] md:w-[300px] lg:w-[320px] shrink-0"
                    : "w-40 sm:w-44 md:w-48 shrink-0"
                }
              >
                {isLandscape ? (
                  <LandscapeMovieCard
                    movie={movie}
                    showReleaseDate={showReleaseDate}
                  />
                ) : (
                  <MovieCard
                    movie={movie}
                    showReleaseDate={showReleaseDate}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

MovieCarousel.displayName = "MovieCarousel";

MovieCarousel.propTypes = {
  title: PropTypes.string.isRequired,
  movies: PropTypes.array,
  loading: PropTypes.bool,
  viewAllTo: PropTypes.string,
  showReleaseDate: PropTypes.bool,
  cardVariant: PropTypes.oneOf(["portrait", "landscape"]),
};

export default MovieCarousel;
