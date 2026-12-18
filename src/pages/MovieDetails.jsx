import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  FiBookmark,
  FiCheck,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiList,
  FiPause,
  FiPlay,
  FiShare2,
  FiStar,
  FiUser,
  FiVolume2,
  FiVolumeX,
  FiX,
} from "react-icons/fi";
import BackgroundTrailer from "../components/BackgroundTrailer";
import MovieCarousel from "../components/MovieCarousel";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import useMovieDetails from "../hooks/useMovieDetails";
import { usePlayback } from "../context/PlaybackContext";
import { getImageUrl } from "../services/tmdb";
import {
  formatDate,
  formatRating,
  formatRuntime,
  formatYear,
} from "../utils/helpers";

const WATCH_LATER_STORAGE_KEY = "movietings-watchlist";
const CUSTOM_LIST_STORAGE_KEY = "movietings-custom-list";

const readStoredIds = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const toggleStoredId = (storageKey, id) => {
  const current = readStoredIds(storageKey);
  const exists = current.includes(id);
  const updated = exists
    ? current.filter((item) => item !== id)
    : [...current, id];

  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  return !exists;
};

const MovieDetails = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setPlaybackStatus } = usePlayback();

  const trailerPlayerRef = useRef(null);
  const [hasStartedTrailer, setHasStartedTrailer] = useState(false);
  const [isBgPlaying, setIsBgPlaying] = useState(false);
  const [isBgMuted, setIsBgMuted] = useState(true);
  const [trailerAvailable, setTrailerAvailable] = useState(null);

  const [inWatchLater, setInWatchLater] = useState(false);
  const [inCustomList, setInCustomList] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const {
    movie,
    trailer,
    trailerUrl,
    trailerError,
    galleryImages,
    certification,
    director,
    writers,
    keyCastCrew,
    similar,
    loading,
    error,
    retry,
  } = useMovieDetails(id);

  // Reset trailer, lightbox, and global playback state when navigating movies or unmounting
  useEffect(() => {
    setHasStartedTrailer(false);
    setIsBgPlaying(false);
    setIsBgMuted(true);
    setTrailerAvailable(null);
    setLightboxIndex(null);
    setShareFeedback("");
    setPlaybackStatus("idle");

    return () => setPlaybackStatus("idle");
  }, [id, setPlaybackStatus]);

  // Autoplay trailer when navigated from Hero "Watch Trailer"
  useEffect(() => {
    if (
      loading ||
      !movie ||
      !trailer?.key ||
      searchParams.get("autoplayTrailer") !== "true"
    ) {
      return;
    }

    setIsBgMuted(true);
    setHasStartedTrailer(true);
    setIsBgPlaying(true);
    window.scrollTo({ top: 0, behavior: "auto" });

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("autoplayTrailer");
    setSearchParams(nextParams, { replace: true });
  }, [loading, movie, trailer?.key, searchParams, setSearchParams]);

  // Sync saved Watch Later & Custom List states from localStorage
  useEffect(() => {
    if (!movie?.id) return;
    setInWatchLater(readStoredIds(WATCH_LATER_STORAGE_KEY).includes(movie.id));
    setInCustomList(readStoredIds(CUSTOM_LIST_STORAGE_KEY).includes(movie.id));
  }, [movie?.id]);

  // Keyboard navigation for Gallery Lightbox
  useEffect(() => {
    if (lightboxIndex === null || galleryImages.length === 0) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, galleryImages.length]);

  const handleAvailabilityChange = useCallback((available) => {
    setTrailerAvailable(available);
  }, []);

  const handlePlaybackChange = useCallback((playing) => {
    setIsBgPlaying(playing);
  }, []);

  const handleStartOrResumeTrailer = () => {
    if (!trailer?.key || trailerAvailable === false) return;
    setHasStartedTrailer(true);
    setIsBgPlaying(true);
    trailerPlayerRef.current?.play();
  };

  const handleTogglePlayPause = (e) => {
    e?.stopPropagation();
    if (!trailer?.key || trailerAvailable === false) return;
    if (isBgPlaying) {
      setIsBgPlaying(false);
      trailerPlayerRef.current?.pause();
    } else {
      setHasStartedTrailer(true);
      setIsBgPlaying(true);
      trailerPlayerRef.current?.play();
    }
  };

  const handleToggleMute = (e) => {
    e?.stopPropagation();
    if (!trailer?.key || trailerAvailable === false) return;
    const nextMuted = !isBgMuted;
    setIsBgMuted(nextMuted);
    trailerPlayerRef.current?.setMuted(nextMuted);
  };

  const handleToggleWatchLater = () => {
    if (!movie?.id) return;
    setInWatchLater(toggleStoredId(WATCH_LATER_STORAGE_KEY, movie.id));
  };

  const handleToggleCustomList = () => {
    if (!movie?.id) return;
    setInCustomList(toggleStoredId(CUSTOM_LIST_STORAGE_KEY, movie.id));
  };

  const handleShare = async () => {
    if (!movie) return;
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${movie.title} — MOVIE TINGS`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback("Copied");
        setTimeout(() => setShareFeedback(""), 2000);
      }
    } catch {
      // Ignore user-cancelled share sheet
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#080808] pt-24">
        <LoadingSpinner fullScreen label="Loading movie profile..." />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#080808] pt-32 pb-16 px-4">
        <ErrorMessage
          title="Movie Not Found"
          message={error || "We could not find details for the requested movie."}
          onRetry={retry}
        />
      </div>
    );
  }

  const backdropUrl = getImageUrl(movie.backdrop_path, "original");
  const posterUrl = getImageUrl(movie.poster_path, "w500");
  const runtimeLabel = formatRuntime(movie.runtime);
  const releaseYear = formatYear(movie.release_date);
  const primaryGenre = movie.genres?.[0]?.name || null;
  const trailerUnavailable =
    trailerError || !trailer?.key || !trailerUrl || trailerAvailable === false;

  const countriesLabel = movie.production_countries?.length
    ? movie.production_countries.map((c) => c.name).join(", ")
    : null;

  const spokenLanguageName =
    movie.spoken_languages?.find(
      (lang) => lang.iso_639_1 === movie.original_language
    )?.english_name || movie.original_language?.toUpperCase();

  const detailRows = [
    director && { label: "Director", value: director.name },
    writers.length > 0 && { label: "Writers", value: writers.join(", ") },
    countriesLabel && { label: "Country", value: countriesLabel },
    spokenLanguageName && {
      label: "Original Language",
      value: spokenLanguageName,
    },
    movie.release_date && {
      label: "Release Date",
      value: formatDate(movie.release_date),
    },
  ].filter(Boolean);

  const visibleGallery = galleryImages.slice(0, 5);
  const hasGallery = visibleGallery.length > 0;
  const [heroStill, ...thumbStills] = visibleGallery;

  const renderActionButtons = (belowContent = false) => (
    <div
      className={
        belowContent
          ? "grid grid-cols-3 gap-2 lg:hidden"
          : "hidden lg:flex flex-col gap-2"
      }
    >
      <button
        type="button"
        onClick={handleToggleWatchLater}
        className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-md border text-[11px] sm:text-xs font-medium transition cursor-pointer ${inWatchLater
          ? "bg-[#D00000] border-[#D00000] text-white"
          : "bg-[#F0F0F0] dark:bg-[#151515] border-[#C5C5C5] dark:border-[#292929] text-[#181818] dark:text-white hover:border-[#D00000]"
          }`}
      >
        {inWatchLater ? (
          <FiCheck className="text-xs shrink-0" />
        ) : (
          <FiBookmark className="text-xs shrink-0" />
        )}
        <span className="truncate">{inWatchLater ? "Saved" : "Watch Later"}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleCustomList}
        className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-md border text-[11px] sm:text-xs font-medium transition cursor-pointer ${inCustomList
          ? "bg-[#D00000] border-[#D00000] text-white"
          : "bg-[#F0F0F0] dark:bg-[#151515] border-[#C5C5C5] dark:border-[#292929] text-[#181818] dark:text-white hover:border-[#D00000]"
          }`}
      >
        {inCustomList ? (
          <FiCheck className="text-xs shrink-0" />
        ) : (
          <FiList className="text-xs shrink-0" />
        )}
        <span className="truncate">{inCustomList ? "In List" : "Add To List"}</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-md bg-[#F0F0F0] dark:bg-[#151515] border border-[#C5C5C5] dark:border-[#292929] text-[11px] sm:text-xs font-medium text-[#181818] dark:text-white hover:border-[#D00000] transition cursor-pointer"
      >
        <FiShare2 className="text-xs shrink-0" />
        <span className="truncate">{shareFeedback || "Share"}</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#E8E8E8] dark:bg-[#080808] text-[#181818] dark:text-white pt-16 md:pt-[74px] transition-colors duration-300">
      {/* SECTION 1: Strict 16:9 Responsive Hero Container shared by Cover Image & Video */}
      <section className="trailer-hero">
        <BackgroundTrailer
          ref={trailerPlayerRef}
          videoKey={trailer?.key}
          videoSite={trailer?.site}
          embedUrl={trailerUrl}
          backdropUrl={backdropUrl}
          title={movie.title}
          autoPlay={false}
          isMuted={isBgMuted}
          isPlaying={isBgPlaying}
          hasStarted={hasStartedTrailer}
          onAvailabilityChange={handleAvailabilityChange}
          onPlaybackChange={handlePlaybackChange}
          onPlaybackStateChange={setPlaybackStatus}
          onMuteChange={setIsBgMuted}
        />

        {/* Top Header Bar Inside Hero (Hidden while trailer actively plays) */}
        {!isBgPlaying && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 pt-2.5 sm:pt-5 px-3 sm:px-8 lg:px-12 max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            {/* Top-Left: Movie Title (Year) */}
            <h1 className="font-playfair text-base sm:text-3xl lg:text-4xl font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {movie.title}{" "}
              {releaseYear !== "TBA" && (
                <span className="font-normal text-white/75">({releaseYear})</span>
              )}
            </h1>

            {/* Top-Right: Rating & Watch Later */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-3 text-[11px] sm:text-xs text-white">
              <div className="inline-flex items-center gap-1 rounded bg-black/55 backdrop-blur-sm border border-white/15 px-2 sm:px-2.5 py-1 sm:py-1.5 font-semibold">
                <FiStar className="text-amber-400 fill-current text-[11px] sm:text-xs" />
                <span>{formatRating(movie.vote_average)}</span>
                <span className="text-white/60 font-normal">/ 10</span>
              </div>

              <button
                type="button"
                onClick={handleToggleWatchLater}
                className={`inline-flex items-center gap-1 rounded border px-2 sm:px-2.5 py-1 sm:py-1.5 font-medium backdrop-blur-sm transition cursor-pointer ${inWatchLater
                  ? "bg-[#D00000] border-[#D00000] text-white"
                  : "bg-black/55 border-white/15 text-white/90 hover:border-[#D00000]"
                  }`}
              >
                {inWatchLater ? (
                  <FiCheck className="text-[11px] sm:text-xs" />
                ) : (
                  <FiClock className="text-[11px] sm:text-xs" />
                )}
                <span>{inWatchLater ? "Saved" : "Watch Later"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Center Play / Resume Trigger OR Trailer Unavailable Message */}
        {!isBgPlaying && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            {trailerUnavailable ? (
              <div className="rounded-md bg-black/70 border border-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide text-white/85 backdrop-blur-md">
                {trailerError ? "Unable to Load Trailer" : "Trailer Unavailable"}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartOrResumeTrailer}
                aria-label={
                  hasStartedTrailer
                    ? `Resume ${movie.title} trailer`
                    : `Play ${movie.title} trailer`
                }
                className="pointer-events-auto group flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[#D00000]/90 hover:bg-[#D00000] text-white shadow-[0_0_30px_rgba(208,0,0,0.5)] ring-4 ring-white/25 hover:ring-white/45 transition-all duration-300 hover:scale-105 cursor-pointer"
              >
                <FiPlay className="text-lg sm:text-2xl ml-0.5" />
              </button>
            )}
          </div>
        )}

        {/* Bottom-Center Scroll Cue (Desktop Full-Screen Only) */}
        {!isBgPlaying && (
          <div className="pointer-events-none hidden lg:flex absolute inset-x-0 bottom-6 z-20 items-center justify-center px-8">
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("movie-profile-content")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              aria-label="Scroll down to movie details"
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 hover:border-[#D00000] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-widest text-white/85 backdrop-blur-md transition cursor-pointer"
            >
              <span>Scroll for Details</span>
              <FiChevronDown className="text-sm animate-bounce" />
            </button>
          </div>
        )}

        {/* Approved Custom Controls: Play/Pause + Sound On/Off in Bottom-Right Corner */}
        {!trailerUnavailable && (
          <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6 lg:bottom-6 lg:right-8 z-40 flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={isBgPlaying ? "Pause trailer" : "Play trailer"}
              className="flex h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 items-center justify-center rounded-full bg-black/65 hover:bg-black/90 border border-white/25 hover:border-[#D00000] text-white backdrop-blur-md transition cursor-pointer shadow-lg"
            >
              {isBgPlaying ? (
                <FiPause className="text-xs sm:text-sm md:text-base" />
              ) : (
                <FiPlay className="text-xs sm:text-sm md:text-base ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isBgMuted ? "Unmute trailer" : "Mute trailer"}
              className="flex h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 items-center justify-center rounded-full bg-black/65 hover:bg-black/90 border border-white/25 hover:border-[#D00000] text-white backdrop-blur-md transition cursor-pointer shadow-lg"
            >
              {isBgMuted ? (
                <FiVolumeX className="text-xs sm:text-sm md:text-base" />
              ) : (
                <FiVolume2 className="text-xs sm:text-sm md:text-base" />
              )}
            </button>
          </div>
        )}
      </section>

      {/* Main Content Container */}
      <div
        id="movie-profile-content"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 space-y-8"
      >
        {/* SECTION 2: Responsive Movie Profile */}
        <section
          aria-label="Movie profile"
          className={`grid grid-cols-1 md:grid-cols-[180px_1fr] gap-5 sm:gap-6 lg:gap-9 items-start ${hasGallery
            ? "lg:grid-cols-[18%_minmax(0,1fr)_25%]"
            : "lg:grid-cols-[18%_1fr]"
            }`}
        >
          {/* LEFT COLUMN (~18%): Compact Portrait Poster (+ Actions below on Tablet/Desktop) */}
          <div className="w-36 sm:w-44 md:w-full mx-auto md:mx-0 md:col-start-1 md:row-start-1 lg:col-start-1 lg:row-start-1 lg:row-span-2 space-y-2.5">
            {posterUrl && (
              <div className="overflow-hidden rounded-lg border border-[#C5C5C5] dark:border-[#292929] bg-[#DEDEDE] dark:bg-[#151515] shadow-md">
                <img
                  src={posterUrl}
                  alt={movie.title}
                  className="w-full aspect-[2/3] object-cover"
                />
              </div>
            )}

            {renderActionButtons(false)}
          </div>

          {/* CENTER COLUMN TOP: Title, Rating, Metadata, Summary (+ Mobile Actions below overview) */}
          <div className="min-w-0 md:col-start-2 md:row-start-1 lg:col-start-2 lg:row-start-1 space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3 text-center md:text-left">
              <h2 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[#181818] dark:text-white">
                {movie.title}
              </h2>
              <span className="inline-flex items-center gap-1 rounded bg-[#D00000] px-2 py-0.5 text-xs font-semibold text-white">
                <FiStar className="fill-current text-[11px]" />
                {formatRating(movie.vote_average)}
              </span>
            </div>

            {movie.tagline && (
              <p className="font-playfair italic text-sm sm:text-base text-center md:text-left text-[#555555] dark:text-[#A0A0A0]">
                “{movie.tagline}”
              </p>
            )}

            {/* Compact Statistics Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1.5 text-xs text-[#555555] dark:text-[#A0A0A0]">
              <span className="inline-flex items-center gap-1 font-medium text-[#181818] dark:text-white">
                <FiStar className="text-amber-500 fill-current text-[11px]" />
                {formatRating(movie.vote_average)}
              </span>

              {movie.vote_count > 0 && (
                <>
                  <span className="text-[#C5C5C5] dark:text-[#292929]">|</span>
                  <span>{movie.vote_count.toLocaleString()} votes</span>
                </>
              )}

              {certification && (
                <>
                  <span className="text-[#C5C5C5] dark:text-[#292929]">|</span>
                  <span className="rounded border border-[#C5C5C5] dark:border-[#292929] px-1.5 py-0.5 text-[11px] font-semibold text-[#181818] dark:text-white">
                    {certification}
                  </span>
                </>
              )}

              {runtimeLabel && (
                <>
                  <span className="text-[#C5C5C5] dark:text-[#292929]">|</span>
                  <span className="inline-flex items-center gap-1">
                    <FiClock className="text-[11px]" />
                    {runtimeLabel}
                  </span>
                </>
              )}

              {primaryGenre && (
                <>
                  <span className="text-[#C5C5C5] dark:text-[#292929]">|</span>
                  <span>{primaryGenre}</span>
                </>
              )}

              {releaseYear !== "TBA" && (
                <>
                  <span className="text-[#C5C5C5] dark:text-[#292929]">|</span>
                  <span>{releaseYear}</span>
                </>
              )}
            </div>

            {movie.overview && (
              <p className="text-sm leading-relaxed text-[#555555] dark:text-[#A0A0A0] line-clamp-3 md:line-clamp-4">
                {movie.overview}
              </p>
            )}

            {/* Mobile-only Action Row directly after Overview */}
            <div className="pt-1">{renderActionButtons(true)}</div>
          </div>

          {/* GALLERY: Two-Column Grid (Below Poster/Summary on Mobile & Tablet, Col 3 on Desktop) */}
          {hasGallery && (
            <div className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:row-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-0.5 rounded-full bg-[#D00000]" />
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#181818] dark:text-white">
                    Gallery
                  </h3>
                </div>
                <span className="text-xs text-[#555555] dark:text-[#A0A0A0]">
                  {galleryImages.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {heroStill && (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    aria-label={`Preview ${movie.title} gallery image 1`}
                    className="group relative col-span-2 aspect-video overflow-hidden rounded-md border border-[#C5C5C5] dark:border-[#292929] bg-[#DEDEDE] dark:bg-[#151515] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D00000]"
                  >
                    <img
                      src={getImageUrl(heroStill.file_path, "w780")}
                      alt={`${movie.title} backdrop still`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                )}

                {thumbStills.map((img, idx) => (
                  <button
                    key={img.file_path}
                    type="button"
                    onClick={() => setLightboxIndex(idx + 1)}
                    aria-label={`Preview ${movie.title} gallery image ${idx + 2}`}
                    className="group relative aspect-video overflow-hidden rounded-md border border-[#C5C5C5] dark:border-[#292929] bg-[#DEDEDE] dark:bg-[#151515] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D00000]"
                  >
                    <img
                      src={getImageUrl(img.file_path, "w500")}
                      alt={`${movie.title} still ${idx + 2}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DETAILS & CAST: Stacked Vertically on Mobile, Side-by-Side on Tablet & Desktop */}
          <div className="min-w-0 md:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12 pt-5 border-t border-[#C5C5C5] dark:border-[#292929]">
            {/* Left: Details */}
            <div className="space-y-3 sm:pr-4">
              <div className="flex items-center gap-2">
                <span className="h-4 w-0.5 rounded-full bg-[#D00000]" />
                <h3 className="font-playfair text-lg font-bold text-[#181818] dark:text-white">
                  Details
                </h3>
              </div>

              <dl className="space-y-2 text-xs sm:text-sm">
                {detailRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-wrap sm:flex-nowrap justify-between gap-x-4 gap-y-1 py-1.5 border-b border-[#C5C5C5]/60 dark:border-[#292929]"
                  >
                    <dt className="text-[#555555] dark:text-[#A0A0A0] shrink-0">
                      {row.label}:
                    </dt>
                    <dd className="text-left sm:text-right font-medium text-[#181818] dark:text-white break-words min-w-0">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right: Key Cast & Crew (Hero, Heroine, Villain, Director, Music Director) */}
            {keyCastCrew.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-0.5 rounded-full bg-[#D00000]" />
                  <h3 className="font-playfair text-lg font-bold text-[#181818] dark:text-white">
                    Cast &amp; Crew
                  </h3>
                </div>

                <ul className="space-y-2.5">
                  {keyCastCrew.map((person) => {
                    const avatarUrl = getImageUrl(person.profile_path, "w185");
                    return (
                      <li
                        key={person.key}
                        className="flex items-center gap-3"
                      >
                        <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden border border-[#C5C5C5] dark:border-[#292929] bg-[#DEDEDE] dark:bg-[#151515] flex items-center justify-center">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={person.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FiUser className="text-sm text-[#555555] dark:text-[#A0A0A0]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs sm:text-sm font-medium text-[#181818] dark:text-white">
                            {person.name}
                          </p>
                          {person.subtitle && (
                            <p className="truncate text-xs text-[#555555] dark:text-[#A0A0A0]">
                              {person.subtitle}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: Full-Width Storyline Section */}
        {movie.overview && (
          <section className="pt-8 border-t border-[#C5C5C5] dark:border-[#292929] space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-4 w-0.5 rounded-full bg-[#D00000]" />
              <h3 className="font-playfair text-xl sm:text-2xl font-bold uppercase tracking-wide text-[#181818] dark:text-white">
                Storyline
              </h3>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[#181818]/90 dark:text-[#E5E5E5]">
              {movie.overview}
            </p>
          </section>
        )}
      </div>

      {/* SECTION 4: Similar Movies */}
      {similar.length > 0 && (
        <div className="border-t border-[#C5C5C5] dark:border-[#292929] pt-2 pb-6">
          <MovieCarousel
            title="Similar Movies"
            movies={similar}
            cardVariant="landscape"
          />
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image preview"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="self-end flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-[#D00000] text-white transition cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>

            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/15">
              <img
                src={getImageUrl(
                  galleryImages[lightboxIndex].file_path,
                  "w1280"
                )}
                alt={`${movie.title} gallery ${lightboxIndex + 1}`}
                className="h-full w-full object-contain"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (prev) =>
                          (prev - 1 + galleryImages.length) %
                          galleryImages.length
                      )
                    }
                    aria-label="Previous gallery image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 hover:bg-[#D00000] text-white border border-white/20 transition cursor-pointer"
                  >
                    <FiChevronLeft className="text-xl" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (prev) => (prev + 1) % galleryImages.length
                      )
                    }
                    aria-label="Next gallery image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 hover:bg-[#D00000] text-white border border-white/20 transition cursor-pointer"
                  >
                    <FiChevronRight className="text-xl" />
                  </button>
                </>
              )}
            </div>

            <p className="text-xs text-gray-400">
              {lightboxIndex + 1} / {galleryImages.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
