import PropTypes from "prop-types";

const SkeletonLoader = ({ count = 12, variant = "grid" }) => {
  if (variant === "hero") {
    return (
      <div className="relative h-screen min-h-[620px] w-full bg-[#111111] animate-pulse overflow-hidden">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center pt-20">
          <div className="max-w-lg w-full space-y-5">
            <div className="h-12 w-4/5 rounded-lg bg-white/10" />
            <div className="h-4 w-1/2 rounded bg-white/10" />
            <div className="h-16 w-full rounded bg-white/10" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 rounded bg-white/15" />
              <div className="h-11 w-36 rounded bg-white/10" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        variant === "row"
          ? "flex gap-4 overflow-hidden"
          : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
      }
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`aspect-video rounded-xl overflow-hidden bg-[#DEDEDE] dark:bg-[#151515] border border-[#C5C5C5] dark:border-white/[0.08] animate-pulse ${
            variant === "row"
              ? "w-[235px] sm:w-[270px] md:w-[300px] lg:w-[320px] shrink-0"
              : ""
          }`}
        />
      ))}
    </div>
  );
};

SkeletonLoader.propTypes = {
  count: PropTypes.number,
  variant: PropTypes.oneOf(["grid", "row", "hero"]),
};

export default SkeletonLoader;
