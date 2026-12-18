import PropTypes from "prop-types";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  loading = false,
}) => {
  if (!totalPages || totalPages <= 1) return null;

  const canPrev = currentPage > 1 && !loading;
  const canNext = currentPage < totalPages && !loading;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-4 pt-4"
    >
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F0F0] dark:bg-[#151515] border border-[#C5C5C5] dark:border-[#292929] text-[#181818] dark:text-white hover:border-[#D00000] hover:text-[#D00000] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <FiChevronLeft className="text-base" />
      </button>

      <span
        aria-current="page"
        className="min-w-[2.25rem] text-center text-sm sm:text-base font-semibold text-[#181818] dark:text-white"
      >
        {currentPage}
      </span>

      <button
        type="button"
        disabled={!canNext}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F0F0] dark:bg-[#151515] border border-[#C5C5C5] dark:border-[#292929] text-[#181818] dark:text-white hover:border-[#D00000] hover:text-[#D00000] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <FiChevronRight className="text-base" />
      </button>
    </nav>
  );
};

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default Pagination;
