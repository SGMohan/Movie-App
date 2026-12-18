import PropTypes from "prop-types";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

const ErrorMessage = ({
  title = "Something went wrong",
  message = "Unable to load movie data right now.",
  onRetry,
}) => {
  return (
    <div className="rounded-2xl p-8 sm:p-10 text-center max-w-lg mx-auto bg-[#F0F0F0] dark:bg-[#181818] border border-[#C5C5C5] dark:border-white/10 shadow-sm space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#D00000]/15 text-[#D00000]">
        <FiAlertCircle className="text-2xl" />
      </div>
      <h3 className="font-playfair text-2xl font-bold text-[#181818] dark:text-white">
        {title}
      </h3>
      <p className="text-sm text-[#555555] dark:text-[#A0A0A0]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-[#D00000] hover:bg-[#b00000] text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
        >
          <FiRefreshCw className="text-sm" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
};

ErrorMessage.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  onRetry: PropTypes.func,
};

export default ErrorMessage;
