import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiMenu, FiSearch } from "react-icons/fi";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/movies", label: "Movies" },
  { to: "/upcoming", label: "Upcoming" },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleOpenSearch = () => {
    setShowMobileMenu(false);
    navigate("/movies?focusSearch=true");
  };

  const isHeroRoute = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setShowMobileMenu(false);
  }, [location.pathname]);

  const overHero = isHeroRoute && !isScrolled;

  const surfaceClass = isScrolled
    ? "bg-[#E2E2E2]/95 dark:bg-[#080808]/90 backdrop-blur-xl border-b border-[#C5C5C5] dark:border-white/10 shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.65)]"
    : isHeroRoute
    ? "bg-transparent border-b border-transparent"
    : "bg-[#E2E2E2]/90 dark:bg-[#080808]/85 backdrop-blur-md border-b border-[#C5C5C5] dark:border-white/10";

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 w-full">
        <div className={`transition-all duration-300 ${surfaceClass}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 md:h-[74px] items-center justify-between gap-4">
              {/* Left: Red Stacked MOVIE TINGS Wordmark */}
              <Link
                to="/"
                className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D00000] rounded"
                aria-label="MOVIE TINGS Home"
              >
                <BrandLogo className="transition-transform duration-200 hover:scale-105" />
              </Link>

              {/* Center: Home, Movies, Upcoming */}
              <nav
                aria-label="Primary navigation"
                className="hidden md:flex items-center gap-8 lg:gap-11"
              >
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className="group flex flex-col gap-1 py-1 text-xs lg:text-sm font-medium uppercase tracking-[0.16em]"
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`transition-colors duration-200 ${
                            isActive
                              ? "text-[#D00000] font-semibold"
                              : overHero
                              ? "text-white/90 group-hover:text-white"
                              : "text-[#181818] dark:text-white/90 group-hover:text-[#D00000] dark:group-hover:text-white"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`h-0.5 rounded-full bg-[#D00000] transition-all duration-300 ${
                            isActive ? "w-full" : "w-0 group-hover:w-full"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              {/* Right: Search Icon, Theme Toggle (Desktop), Mobile Hamburger */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  aria-label="Search movies"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
                    overHero
                      ? "border-white/25 bg-black/30 text-white hover:border-[#D00000] hover:bg-black/50 backdrop-blur-md"
                      : "border-[#C5C5C5] dark:border-white/15 bg-[#E8E8E8] dark:bg-white/[0.06] text-[#181818] dark:text-white hover:border-[#D00000] dark:hover:border-[#D00000]"
                  }`}
                >
                  <FiSearch className="text-base" />
                </button>

                <div className="hidden md:block">
                  <ThemeToggle overHero={overHero} />
                </div>

                <button
                  type="button"
                  onClick={() => setShowMobileMenu(true)}
                  aria-label="Open mobile menu"
                  aria-expanded={showMobileMenu}
                  className={`md:hidden flex h-9 w-9 items-center justify-center rounded-full bg-transparent border transition-all duration-200 cursor-pointer focus:outline-none ${
                    overHero
                      ? "border-white/25 text-white opacity-85 hover:opacity-100 hover:bg-[#1A1A1A] hover:border-white/45"
                      : "border-[#C5C5C5] dark:border-white/20 text-[#181818] dark:text-white opacity-85 hover:opacity-100 hover:bg-[#DEDEDE] dark:hover:bg-[#1A1A1A] hover:border-[#999999] dark:hover:border-white/40"
                  }`}
                >
                  <FiMenu className="text-lg" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={showMobileMenu}
        links={NAV_LINKS}
        onClose={() => setShowMobileMenu(false)}
      />
    </>
  );
};

export default Navbar;
