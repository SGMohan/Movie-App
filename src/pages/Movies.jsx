import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MovieFilters from "../components/MovieFilters";
import MovieGrid from "../components/MovieGrid";
import Pagination from "../components/Pagination";
import useDebounce from "../hooks/useDebounce";
import useMovies from "../hooks/useMovies";

const Movies = () => {
  const [searchInput, setSearchInput] = useState("");
  const [genreId, setGenreId] = useState("");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchParams.get("focusSearch") !== "true") return undefined;

    const timer = setTimeout(() => {
      const input = searchInputRef.current;
      if (input) {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        try {
          input.focus({ preventScroll: true });
          if (input.value) {
            input.select();
          }
        } catch {
          // Ignore focus restrictions on mobile browsers
        }
      }

      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("focusSearch");
      setSearchParams(nextParams, { replace: true });
    }, 80);

    return () => clearTimeout(timer);
  }, [searchParams, setSearchParams]);

  const debouncedSearch = useDebounce(searchInput, 400);

  const { movies, genres, loading, isRefreshing, error, totalPages, retry } =
    useMovies({
      mode: "discover",
      searchQuery: debouncedSearch,
      genreId,
      sortBy,
      page,
    });

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    Boolean(genreId) ||
    sortBy !== "popularity.desc";

  const handleReset = () => {
    setSearchInput("");
    setGenreId("");
    setSortBy("popularity.desc");
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#080808] pt-24 pb-16 sm:pt-28 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Page Header with Unified Search + Filters Beside Explore Movies */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 border-b border-[#C5C5C5] dark:border-white/10 pb-6">
          <div className="space-y-2 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-[#D00000]" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D00000]">
                Library
              </span>
            </div>
            <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-[#181818] dark:text-white">
              Explore Movies
            </h1>
            <p className="text-sm sm:text-base text-[#555555] dark:text-[#A0A0A0]">
              Discover movies from every genre.
            </p>
          </div>

          <MovieFilters
            searchValue={searchInput}
            searchInputRef={searchInputRef}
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
            hasActiveFilters={hasActiveFilters}
            onReset={handleReset}
          />
        </div>

        {/* Immediate Movie Grid */}
        <MovieGrid
          movies={movies}
          loading={loading}
          isRefreshing={isRefreshing}
          error={error}
          onRetry={retry}
          onReset={handleReset}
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

export default Movies;
