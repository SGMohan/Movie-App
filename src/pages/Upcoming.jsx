import { useState } from "react";
import MovieFilters from "../components/MovieFilters";
import MovieGrid from "../components/MovieGrid";
import Pagination from "../components/Pagination";
import useDebounce from "../hooks/useDebounce";
import useMovies from "../hooks/useMovies";

const UPCOMING_SORT_OPTIONS = [
  { id: "primary_release_date.asc", label: "Soonest Release" },
  { id: "primary_release_date.desc", label: "Latest Release" },
  { id: "popularity.desc", label: "Most Anticipated" },
  { id: "vote_average.desc", label: "Highest Rated" },
];

const Upcoming = () => {
  const [searchInput, setSearchInput] = useState("");
  const [genreId, setGenreId] = useState("");
  const [sortBy, setSortBy] = useState("primary_release_date.asc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchInput, 400);

  const { movies, genres, loading, isRefreshing, error, totalPages, retry } = useMovies({
    mode: "upcoming",
    searchQuery: debouncedSearch,
    genreId,
    sortBy,
    page,
  });

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    Boolean(genreId) ||
    sortBy !== "primary_release_date.asc";

  const handleReset = () => {
    setSearchInput("");
    setGenreId("");
    setSortBy("primary_release_date.asc");
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#080808] pt-24 pb-16 sm:pt-28 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Page Header */}
        <div className="space-y-2 border-b border-[#C5C5C5] dark:border-white/10 pb-6">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#D00000]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D00000]">
              Theatrical Calendar
            </span>
          </div>
          <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-[#181818] dark:text-white">
            Upcoming Movies
          </h1>
          <p className="text-sm sm:text-base text-[#555555] dark:text-[#A0A0A0]">
            Get ready for what&apos;s coming next.
          </p>
        </div>

        {/* Compact Toolbar */}
        <MovieFilters
          searchValue={searchInput}
          onSearchChange={(val) => {
            setSearchInput(val);
            setPage(1);
          }}
          genreId={genreId}
          onGenreChange={(val) => {
            setGenreId(val);
            setPage(1);
          }}
          genres={genres}
          sortBy={sortBy}
          onSortChange={(val) => {
            setSortBy(val);
            setPage(1);
          }}
          sortOptions={UPCOMING_SORT_OPTIONS}
          hasActiveFilters={hasActiveFilters}
          onReset={handleReset}
        />

        {/* Grid */}
        <MovieGrid
          movies={movies}
          loading={loading}
          isRefreshing={isRefreshing}
          error={error}
          onRetry={retry}
          onReset={handleReset}
          showReleaseDate
          emptyTitle="No Upcoming Releases Matched"
          emptyDescription="Try clearing your search or switching genres."
        />

        {/* Pagination */}
        {(!loading || movies.length > 0) && movies.length > 0 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            loading={loading || isRefreshing}
          />
        )}
      </div>
    </div>
  );
};

export default Upcoming;
