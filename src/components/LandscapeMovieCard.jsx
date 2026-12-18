import { memo, useCallback, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiFilm, FiStar } from "react-icons/fi";
import { prefetchMovieData } from "../services/tmdb";
import { formatDate, formatRating } from "../utils/helpers";
import { shouldAvoidPrefetch } from "../utils/network";

const LandscapeMovieCard = memo(({ movie, showReleaseDate = false }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imageSrc = movie.backdropCard || movie.backdrop || movie.poster;

  const handlePrefetch = useCallback(() => {
    if (!shouldAvoidPrefetch()) {
      prefetchMovieData(movie.id);
    }
  }, [movie.id]);

  return (
    <Link
      to={`/movie/${movie.id}`}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      aria-label={`Open ${movie.title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-[#DEDEDE] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/10 hover:border-[#D00000]/70 shadow-sm hover:shadow-xl dark:hover:shadow-[0_14px_34px_rgba(0,0,0,0.75)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D00000]"
    >
      {imageSrc && !imgError ? (
        <img
          src={imageSrc}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#555555] dark:text-[#A0A0A0]">
          <FiFilm className="text-2xl opacity-50" />
          <span className="text-xs">No Image</span>
        </div>
      )}

      {/* Subtle Hover Dark Overlay (No Buttons) */}
      <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300" />

      {/* Top-Right Compact TMDB Rating Badge */}
      <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md px-2 py-0.5 text-[11px] font-semibold text-amber-400 border border-white/15">
        <FiStar className="fill-current text-[10px]" />
        {formatRating(movie.rating)}
      </span>

      {/* Minimal Bottom Gradient with Title & Release Year */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent pt-8 pb-3 px-3.5">
        <h3 className="font-playfair text-sm sm:text-base font-semibold text-white line-clamp-1 group-hover:text-[#ff4d4d] transition-colors">
          {movie.title}
        </h3>
        <p className="text-[11px] text-gray-300 mt-0.5">
          {showReleaseDate ? formatDate(movie.releaseDate) : movie.year}
        </p>
      </div>
    </Link>
  );
});

LandscapeMovieCard.displayName = "LandscapeMovieCard";

LandscapeMovieCard.propTypes = {
  movie: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    year: PropTypes.string,
    releaseDate: PropTypes.string,
    poster: PropTypes.string,
    backdrop: PropTypes.string,
    backdropHero: PropTypes.string,
    backdropCard: PropTypes.string,
    rating: PropTypes.number,
  }).isRequired,
  showReleaseDate: PropTypes.bool,
};

export default LandscapeMovieCard;
