import PropTypes from "prop-types";

const LoadingSpinner = ({ fullScreen = false, label = "Loading..." }) => {
  if (fullScreen) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-[#C5C5C5] dark:border-white/15 border-t-[#D00000] animate-spin" />
        <p className="text-xs uppercase tracking-[0.2em] text-[#555555] dark:text-[#A0A0A0]">
          {label}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-8 w-8 rounded-full border-3 border-[#C5C5C5] dark:border-white/15 border-t-[#D00000] animate-spin" />
    </div>
  );
};

LoadingSpinner.propTypes = {
  fullScreen: PropTypes.bool,
  label: PropTypes.string,
};

export default LoadingSpinner;
