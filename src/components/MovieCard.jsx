import { useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiFilm, FiStar } from "react-icons/fi";
import { formatDate, formatRating } from "../utils/helpers";

const MovieCard = ({ movie, showReleaseDate = false }) => {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const artworkUrl = movie.poster || movie.backdrop;

  const handleOpen = () => {
    navigate(`/movie/${movie.id}`);
  };

  return (
    <article
      onClick={handleOpen}
      className="group relative flex flex-col overflow-hidden rounded-xl bg-[#F0F0F0] dark:bg-[#181818] border border-[#C5C5C5] dark:border-white/[0.08] shadow-sm hover:shadow-xl dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.75)] hover:border-[#D00000]/60 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* Clean Image Area */}
      <div className="relative aspect-[2/3] overflow-hidden bg-[#DEDEDE] dark:bg-[#111111]">
        {artworkUrl && !imgError ? (
          <img
            src={artworkUrl}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#555555] dark:text-[#A0A0A0] p-3 text-center">
            <FiFilm className="text-2xl opacity-50" />
            <span className="text-xs">No Poster</span>
          </div>
        )}

        {/* Compact Top-Right Rating Badge */}
        <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md px-2 py-0.5 text-[11px] font-semibold text-amber-400 border border-white/15">
          <FiStar className="fill-current text-[10px]" />
          {formatRating(movie.rating)}
        </span>

        {/* Subtle Dark Overlay + Centered VIEW DETAILS Button Only */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 md:bg-black/0 md:group-hover:bg-black/55 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 p-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-[#D00000] hover:bg-[#b00000] text-white text-[11px] font-semibold uppercase tracking-wider shadow-lg shadow-black/40 transition-transform duration-200 hover:scale-105 cursor-pointer"
          >
            <span>View Details</span>
            <FiArrowRight className="text-xs" />
          </button>
        </div>
      </div>

      {/* Compact Footer Below Image: Title, Year, Primary Genre */}
      <div className="p-3 space-y-1">
        <h3 className="font-playfair text-sm font-semibold text-[#181818] dark:text-white line-clamp-1 group-hover:text-[#D00000] transition-colors">
          {movie.title}
        </h3>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#555555] dark:text-[#A0A0A0]">
          <span className="truncate">
            {showReleaseDate ? formatDate(movie.releaseDate) : movie.year}
          </span>
          {movie.genres?.[0] && (
            <span className="text-[11px] font-medium text-[#D00000] truncate max-w-[95px]">
              {movie.genres[0]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

MovieCard.propTypes = {
  movie: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    year: PropTypes.string,
    releaseDate: PropTypes.string,
    poster: PropTypes.string,
    backdrop: PropTypes.string,
    rating: PropTypes.number,
    genres: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  showReleaseDate: PropTypes.bool,
};

export default MovieCard;
