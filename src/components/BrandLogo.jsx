import PropTypes from "prop-types";

const BrandLogo = ({ className = "" }) => {
  return (
    <span
      aria-label="MOVIE TINGS"
      className={`inline-flex flex-col items-center leading-[0.82] select-none uppercase font-display text-[#D00000] tracking-[-0.02em] ${className}`}
    >
      <span className="text-[22px] sm:text-[25px] font-black">MOVIE</span>
      <span className="text-[20px] sm:text-[22px] font-black mt-1">TINGS</span>
    </span>
  );
};

BrandLogo.propTypes = {
  className: PropTypes.string,
};

export default BrandLogo;
