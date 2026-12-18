import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  FiCheck,
  FiChevronDown,
  FiRotateCcw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { MOVIE_GENRES } from "../utils/helpers";

const DEFAULT_SORT_OPTIONS = [
  { id: "popularity.desc", label: "Popularity" },
  { id: "vote_average.desc", label: "Rating" },
  { id: "primary_release_date.desc", label: "Release Date" },
  { id: "original_title.asc", label: "Title (A–Z)" },
];

const FilterDropdown = ({ label, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const current =
    options.find((opt) => String(opt.id) === String(value)) || options[0];

  return (
    <div ref={boxRef} className="relative w-full md:w-[168px]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full h-[40px] flex items-center justify-between gap-2 px-3.5 rounded-lg bg-[#E8E8E8] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/15 hover:border-[#D00000] dark:hover:border-[#D00000] text-xs sm:text-sm transition-colors cursor-pointer"
      >
        <span className="font-medium text-[#181818] dark:text-white truncate">
          {current?.label}
        </span>
        <FiChevronDown
          className={`text-[#555555] dark:text-[#A0A0A0] shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-[#D00000]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="no-scrollbar absolute left-0 top-full mt-2 w-full max-h-[280px] overflow-y-auto rounded-xl bg-[#D5D5D5] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/15 shadow-2xl z-50 py-1.5 px-1.5 space-y-0.5 animate-fadeIn"
        >
          {options.map((opt) => {
            const selected = String(opt.id) === String(value);
            return (
              <li key={String(opt.id)} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(String(opt.id));
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#D00000] text-white font-semibold"
                      : "text-[#181818] dark:text-gray-200 hover:bg-[#C5C5C5]/60 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {selected && <FiCheck className="text-xs shrink-0 ml-2" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

FilterDropdown.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  options: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
};

const MovieFilters = ({
  searchValue = "",
  onSearchChange,
  searchInputRef,
  hideSearch = false,
  genreId,
  onGenreChange,
  genres = MOVIE_GENRES,
  sortBy,
  onSortChange,
  sortOptions = DEFAULT_SORT_OPTIONS,
  hasActiveFilters = false,
  onReset,
}) => {
  const genreOptions = useMemo(
    () => [
      { id: "", label: "All Genres" },
      ...(genres?.length ? genres : MOVIE_GENRES).map((g) => ({
        id: String(g.id),
        label: g.name,
      })),
    ],
    [genres]
  );

  return (
    <section
      aria-label="Search and filter movies"
      className="flex flex-col md:flex-row md:flex-wrap md:items-center gap-3 p-3 sm:p-4 rounded-xl bg-[#DEDEDE] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/10 w-full md:w-fit"
    >
      {/* Compact Search Bar */}
      {!hideSearch && (
        <div className="relative flex items-center h-[40px] w-full md:w-64 lg:w-72 rounded-lg bg-[#E8E8E8] dark:bg-[#080808] border border-[#C5C5C5] dark:border-white/15 focus-within:border-[#D00000] transition-colors">
          <FiSearch className="ml-3 text-[#D00000] shrink-0 text-sm" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search movies by title..."
            aria-label="Search movies"
            className="w-full h-full pl-2.5 pr-8 text-xs sm:text-sm bg-transparent text-[#181818] dark:text-white placeholder-[#555555] dark:placeholder-[#A0A0A0] focus:outline-none"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="mr-2 p-1 rounded-full text-[#555555] dark:text-[#A0A0A0] hover:text-[#181818] dark:hover:text-white cursor-pointer"
            >
              <FiX className="text-sm" />
            </button>
          )}
        </div>
      )}

      {/* Only Two Filters: All Genres + Sorting + Compact Reset Icon */}
      <div className="flex flex-wrap md:flex-nowrap items-center gap-2.5">
        <div className="flex-1 min-w-[130px] md:flex-none">
          <FilterDropdown
            label="Genre"
            value={genreId}
            options={genreOptions}
            onChange={onGenreChange}
          />
        </div>

        <div className="flex-1 min-w-[130px] md:flex-none">
          <FilterDropdown
            label="Sort"
            value={sortBy}
            options={sortOptions}
            onChange={onSortChange}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset filters"
            title="Reset filters"
            className="h-[40px] w-[40px] inline-flex items-center justify-center rounded-lg border border-[#C5C5C5] dark:border-white/15 bg-[#E8E8E8] dark:bg-[#080808] hover:border-[#D00000] text-[#D00000] transition cursor-pointer shrink-0"
          >
            <FiRotateCcw className="text-sm" />
          </button>
        )}
      </div>
    </section>
  );
};

MovieFilters.propTypes = {
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  searchInputRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
  hideSearch: PropTypes.bool,
  genreId: PropTypes.string.isRequired,
  onGenreChange: PropTypes.func.isRequired,
  genres: PropTypes.array,
  sortBy: PropTypes.string.isRequired,
  onSortChange: PropTypes.func.isRequired,
  sortOptions: PropTypes.array,
  hasActiveFilters: PropTypes.bool,
  onReset: PropTypes.func,
};

export default MovieFilters;
