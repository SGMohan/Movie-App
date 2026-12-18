import PropTypes from "prop-types";
import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const ThemeToggle = ({ overHero = false }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDarkMode ? "light" : "dark"} theme`}
      title={`Switch to ${isDarkMode ? "light" : "dark"} theme`}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
        overHero
          ? "border-white/25 bg-black/30 text-white hover:border-[#D00000] hover:bg-black/50 backdrop-blur-md"
          : "border-[#C5C5C5] dark:border-white/15 bg-[#E8E8E8] dark:bg-white/[0.06] text-[#181818] dark:text-white hover:border-[#D00000] dark:hover:border-[#D00000]"
      }`}
    >
      {isDarkMode ? (
        <FiSun className="text-base text-[#D00000]" />
      ) : (
        <FiMoon className="text-base" />
      )}
    </button>
  );
};

ThemeToggle.propTypes = {
  overHero: PropTypes.bool,
};

export default ThemeToggle;
