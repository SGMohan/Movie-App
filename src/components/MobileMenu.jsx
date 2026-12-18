import { useEffect } from "react";
import PropTypes from "prop-types";
import { NavLink } from "react-router-dom";
import { FiX } from "react-icons/fi";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../context/ThemeContext";

const MobileMenu = ({ isOpen, links, onClose }) => {
  const { isDarkMode } = useTheme();

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      aria-hidden={!isOpen}
      className={`md:hidden fixed inset-0 z-[70] transition-opacity duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Translucent Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
      />

      {/* Right-to-Left Sliding Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className={`fixed top-0 right-0 h-full w-[80%] max-w-[360px] bg-[#E2E2E2] dark:bg-[#111111] border-l border-[#C5C5C5] dark:border-white/15 shadow-2xl flex flex-col justify-between p-5 transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="space-y-6">
          {/* Top Bar: Logo + Close Button */}
          <div className="flex items-center justify-between pb-4 border-b border-[#C5C5C5] dark:border-white/10">
            <NavLink to="/" onClick={onClose} aria-label="MOVIE TINGS Home">
              <BrandLogo />
            </NavLink>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5C5C5] dark:border-white/15 bg-[#E8E8E8] dark:bg-[#181818] text-[#181818] dark:text-white hover:border-[#D00000] hover:text-[#D00000] transition cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>
          </div>

          {/* Primary Links */}
          <nav aria-label="Mobile links" className="flex flex-col gap-2">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "bg-[#D00000] text-white shadow-sm"
                      : "text-[#181818] dark:text-white hover:bg-[#D5D5D5] dark:hover:bg-white/[0.08] hover:text-[#D00000]"
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Theme Switch Row */}
        <div className="pt-4 border-t border-[#C5C5C5] dark:border-white/10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#181818] dark:text-white">
              Appearance
            </p>
            <p className="text-[11px] text-[#555555] dark:text-[#A0A0A0]">
              {isDarkMode ? "Dark Cinema" : "Grey Light"}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </aside>
    </div>
  );
};

MobileMenu.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  links: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default MobileMenu;
