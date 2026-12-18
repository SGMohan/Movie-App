import PropTypes from "prop-types";
import { FiRefreshCw } from "react-icons/fi";
import LandscapeMovieCard from "./LandscapeMovieCard";
import SkeletonLoader from "./SkeletonLoader";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";

const MovieGrid = ({
  movies = [],
  loading = false,
  isRefreshing = false,
  error = null,
  onRetry,
  onReset,
  emptyTitle = "No Movies Found",
  emptyDescription = "We couldn't find any movies matching your search.",
  emptySecondaryDescription = "Try adjusting your search or changing your filters to discover more movies.",
  emptyActionLabel = "EXPLORE MOVIES",
  showReleaseDate = false,
}) => {
  if (loading && movies.length === 0) {
    return <SkeletonLoader count={12} variant="grid" />;
  }

  if (error && movies.length === 0) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (!loading && !isRefreshing && movies.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        secondaryDescription={emptySecondaryDescription}
        actionLabel={onReset ? emptyActionLabel : undefined}
        onAction={onReset}
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D00000]/40 bg-[#D00000]/10 px-4 py-2.5 text-xs sm:text-sm text-[#181818] dark:text-white">
          <span>{error} Showing previously loaded movies.</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded bg-[#D00000] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b00000] transition cursor-pointer"
            >
              <FiRefreshCw className="text-xs" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 animate-fadeIn transition-opacity duration-200 ${
          isRefreshing ? "opacity-65" : "opacity-100"
        }`}
      >
        {movies.map((movie) => (
          <LandscapeMovieCard
            key={movie.id}
            movie={movie}
            showReleaseDate={showReleaseDate}
          />
        ))}
      </div>
    </div>
  );
};

MovieGrid.propTypes = {
  movies: PropTypes.array,
  loading: PropTypes.bool,
  isRefreshing: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
  onReset: PropTypes.func,
  emptyTitle: PropTypes.string,
  emptyDescription: PropTypes.string,
  emptySecondaryDescription: PropTypes.string,
  emptyActionLabel: PropTypes.string,
  showReleaseDate: PropTypes.bool,
};

export default MovieGrid;
