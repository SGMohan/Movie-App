import { lazy, Suspense, useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { PlaybackProvider, usePlayback } from "./context/PlaybackContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoadingSpinner from "./components/LoadingSpinner";
import NetworkBanner from "./components/NetworkBanner";
import Home from "./pages/Home";

const Movies = lazy(() => import("./pages/Movies"));
const Upcoming = lazy(() => import("./pages/Upcoming"));
const Search = lazy(() => import("./pages/Search"));
const MovieDetails = lazy(() => import("./pages/MovieDetails"));
const NotFound = lazy(() => import("./pages/NotFound"));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

const MainLayout = () => {
  const { pathname } = useLocation();
  const { setPlaybackStatus } = usePlayback();

  useEffect(() => {
    setPlaybackStatus("idle");
  }, [pathname, setPlaybackStatus]);

  return (
    <div className="min-h-screen bg-[#E8E8E8] text-[#181818] dark:bg-[#080808] dark:text-white transition-colors duration-300 flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <PlaybackProvider>
        <ScrollToTop />
        <NetworkBanner />
        <Suspense fallback={<LoadingSpinner fullScreen label="Loading..." />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/upcoming" element={<Upcoming />} />
              <Route path="/search" element={<Search />} />
              <Route path="/movie/:id" element={<MovieDetails />} />
            </Route>

            {/* Standalone 404 Page without Navbar or Footer */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PlaybackProvider>
    </ThemeProvider>
  );
};

export default App;
