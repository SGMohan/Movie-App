import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";
import MovieGrid from "../components/MovieGrid";
import Pagination from "../components/Pagination";
import EmptyState from "../components/EmptyState";
import useDebounce from "../hooks/useDebounce";
import useMovies from "../hooks/useMovies";

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);

  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    const paramQ = searchParams.get("q") || "";
    setQuery(paramQ);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    const current = searchParams.get("q") || "";
    if (trimmed !== current) {
      if (trimmed) {
        setSearchParams({ q: trimmed }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
      setPage(1);
    }
  }, [debouncedQuery, searchParams, setSearchParams]);

  const { movies, loading, isRefreshing, error, totalPages, totalResults, retry } = useMovies({
    mode: "search",
    searchQuery: debouncedQuery,
    page,
  });

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#080808] pt-24 pb-16 sm:pt-28 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search Header */}
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#D00000]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D00000]">
              TMDB Search
            </span>
          </div>
          <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-[#181818] dark:text-white">
            Search Movies
          </h1>

          <div className="relative flex items-center h-12 rounded-xl bg-[#F0F0F0] dark:bg-[#111111] border border-[#C5C5C5] dark:border-white/15 focus-within:border-[#D00000] shadow-sm transition-colors">
            <FiSearch className="ml-4 text-lg text-[#D00000] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies..."
              aria-label="Search movies"
              autoFocus
              className="w-full h-full pl-3 pr-10 bg-transparent text-sm sm:text-base text-[#181818] dark:text-white placeholder-[#555555] dark:placeholder-[#A0A0A0] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="mr-3 p-1.5 rounded-full text-[#555555] dark:text-[#A0A0A0] hover:text-[#181818] dark:hover:text-white cursor-pointer"
              >
                <FiX />
              </button>
            )}
          </div>

          {debouncedQuery.trim() && !loading && (
            <p className="text-xs sm:text-sm text-[#555555] dark:text-[#A0A0A0]">
              Found{" "}
              <strong className="text-[#181818] dark:text-white">
                {totalResults.toLocaleString()}
              </strong>{" "}
              results for “{debouncedQuery.trim()}”
            </p>
          )}
        </div>

        {/* Results or Prompt */}
        {!debouncedQuery.trim() ? (
          <EmptyState
            title="Start Your Search"
            description="Type any movie title above to explore matching films, ratings, and details."
          />
        ) : (
          <>
            <MovieGrid
              movies={movies}
              loading={loading}
              isRefreshing={isRefreshing}
              error={error}
              onRetry={retry}
              onReset={() => setQuery("")}
              emptyTitle={`No Results for "${debouncedQuery.trim()}"`}
              emptyDescription="Try searching for another movie title."
            />

            {(!loading || movies.length > 0) && movies.length > 0 && (
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                loading={loading || isRefreshing}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Search;
