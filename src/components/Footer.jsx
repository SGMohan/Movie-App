import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const Footer = () => {
  return (
    <footer className="border-t border-[#C5C5C5] dark:border-white/10 bg-[#DEDEDE] dark:bg-[#080808] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <Link to="/" aria-label="MOVIE TINGS Home">
          <BrandLogo />
        </Link>

        <p className="text-xs text-[#555555] dark:text-[#A0A0A0]">
          &copy; {new Date().getFullYear()} MOVIE TINGS. All rights reserved.
        </p>

        <p className="text-xs text-[#555555] dark:text-[#A0A0A0]">
          Film data &amp; artwork provided by{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#D00000] hover:underline"
          >
            TMDB
          </a>
          .
        </p>
      </div>
    </footer>
  );
};

export default Footer;
