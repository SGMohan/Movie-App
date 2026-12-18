import PropTypes from "prop-types";
import LandscapeMovieCard from "./LandscapeMovieCard";
import SkeletonLoader from "./SkeletonLoader";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";

const MovieGrid = ({
  movies = [],
  loading = false,
  error = null,
  onRetry,
  onReset,
  emptyTitle = "No Movies Found",
  emptyDescription = "We couldn't find any movies matching your search.",
  emptySecondaryDescription = "Try adjusting your search or changing your filters to discover more movies.",
  emptyActionLabel = "EXPLORE MOVIES",
  showReleaseDate = false,
}) => {
  if (loading) {
    return <SkeletonLoader count={12} variant="grid" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (movies.length === 0) {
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 animate-fadeIn">
      {movies.map((movie) => (
        <LandscapeMovieCard
          key={movie.id}
          movie={movie}
          showReleaseDate={showReleaseDate}
        />
      ))}
    </div>
  );
};

MovieGrid.propTypes = {
  movies: PropTypes.array,
  loading: PropTypes.bool,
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
