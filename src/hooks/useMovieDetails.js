import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getGenres,
  getMovieDetails,
  getMovieImages,
  peekCachedValue,
  peekMovieDetails,
  peekMovieImages,
} from "../services/tmdb";
import { getMovieTrailer, peekMovieTrailer } from "../services/trailerService";
import {
  extractCertification,
  MOVIE_GENRES,
  normalizeMovie,
} from "../utils/helpers";
import { getFriendlyNetworkError, isCancelError } from "../utils/network";

const EMPTY_TRAILER = {
  video: null,
  embedUrl: null,
  site: null,
  key: null,
  videos: [],
  failed: false,
};

const useMovieDetails = (movieId) => {
  const initialMovie = movieId ? peekMovieDetails(movieId) : null;
  const initialTrailer = movieId ? peekMovieTrailer(movieId) : null;
  const initialImages = movieId ? peekMovieImages(movieId) : null;

  const [movie, setMovie] = useState(initialMovie);
  const [trailerData, setTrailerData] = useState(
    () => initialTrailer || EMPTY_TRAILER
  );
  const [galleryImages, setGalleryImages] = useState(
    () => (initialImages ? initialImages.slice(0, 12) : [])
  );
  const [genresList, setGenresList] = useState(
    () => peekCachedValue("/genre/movie/list", { language: "en-US" }) || MOVIE_GENRES
  );
  const [loading, setLoading] = useState(() => !initialMovie);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const errorRef = useRef(error);
  errorRef.current = error;

  const genreMap = useMemo(() => {
    const map = {};
    genresList.forEach((g) => {
      map[g.id] = g.name;
    });
    return map;
  }, [genresList]);

  useEffect(() => {
    const controller = new AbortController();
    getGenres(controller.signal)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setGenresList(list);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const retry = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  // Automatically recover once internet connectivity returns
  useEffect(() => {
    const onOnline = () => {
      if (errorRef.current) {
        retry();
      }
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [retry]);

  useEffect(() => {
    if (!movieId) return undefined;

    const controller = new AbortController();

    const cachedMovie = reloadTick === 0 ? peekMovieDetails(movieId) : null;
    const cachedTrailer = reloadTick === 0 ? peekMovieTrailer(movieId) : null;
    const cachedImages = reloadTick === 0 ? peekMovieImages(movieId) : null;

    if (cachedMovie) {
      setMovie(cachedMovie);
      if (cachedTrailer) setTrailerData(cachedTrailer);
      if (cachedImages) setGalleryImages(cachedImages.slice(0, 12));
      setError(null);
      setLoading(false);
    }

    // If details, trailer, and gallery are all cached cleanly, skip duplicate network calls
    if (cachedMovie && cachedTrailer && cachedImages) {
      return () => controller.abort();
    }

    const loadDetails = async () => {
      try {
        if (!cachedMovie) {
          setLoading(true);
        }
        setError(null);

        const [detailsData, resolvedTrailer, imagesList] = await Promise.all([
          cachedMovie
            ? Promise.resolve(cachedMovie)
            : getMovieDetails(movieId, controller.signal),
          cachedTrailer
            ? Promise.resolve(cachedTrailer)
            : getMovieTrailer(movieId, controller.signal).catch((videoErr) => {
                if (isCancelError(videoErr)) throw videoErr;
                return { ...EMPTY_TRAILER, failed: true };
              }),
          cachedImages
            ? Promise.resolve(cachedImages)
            : getMovieImages(movieId, controller.signal).catch(() => []),
        ]);

        if (controller.signal.aborted) return;

        setMovie(detailsData);
        setTrailerData({
          ...resolvedTrailer,
          failed: Boolean(resolvedTrailer?.failed),
        });
        setGalleryImages((imagesList || []).slice(0, 12));
      } catch (err) {
        if (isCancelError(err)) return;
        setError(
          getFriendlyNetworkError(
            err,
            "We couldn't load details for this movie."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDetails();
    return () => controller.abort();
  }, [movieId, reloadTick]);

  const parsed = useMemo(() => {
    if (!movie) return null;

    const availableVideos = trailerData.videos || [];
    const trailer = trailerData.video || null;
    const certification = extractCertification(movie.release_dates);
    const crew = movie.credits?.crew || [];
    const director = crew.find((member) => member.job === "Director") || null;
    const musicDirector =
      crew.find((member) =>
        ["Original Music Composer", "Music", "Music Director", "Composer"].includes(
          member.job
        )
      ) ||
      crew.find(
        (member) =>
          member.department === "Sound" &&
          /music|composer|score/i.test(member.job || "")
      ) ||
      null;
    const writers = [
      ...new Set(
        crew
          .filter((member) =>
            ["Screenplay", "Writer", "Story", "Novel"].includes(member.job)
          )
          .map((member) => member.name)
          .filter(Boolean)
      ),
    ];
    const cast = (movie.credits?.cast || []).slice(0, 20);

    // Key Cast & Crew: Hero, Heroine, Villain, Director, Music Director
    const hero = cast.find((member) => member.gender === 2) || cast[0] || null;
    const heroine =
      cast.find((member) => member.id !== hero?.id && member.gender === 1) ||
      cast.find((member) => member.id !== hero?.id) ||
      null;
    const villain =
      cast.find(
        (member) => member.id !== hero?.id && member.id !== heroine?.id
      ) || null;

    const keyCastCrew = [
      hero && {
        key: `hero-${hero.id}`,
        role: "Hero",
        name: hero.name,
        subtitle: hero.character || "Lead Actor",
        profile_path: hero.profile_path,
      },
      heroine && {
        key: `heroine-${heroine.id}`,
        role: "Heroine",
        name: heroine.name,
        subtitle: heroine.character || "Lead Actress",
        profile_path: heroine.profile_path,
      },
      villain && {
        key: `villain-${villain.id}`,
        role: "Villain",
        name: villain.name,
        subtitle: villain.character || "Antagonist",
        profile_path: villain.profile_path,
      },
      director && {
        key: `director-${director.id}`,
        role: "Director",
        name: director.name,
        subtitle: "Director",
        profile_path: director.profile_path,
      },
      musicDirector && {
        key: `music-${musicDirector.id}`,
        role: "Music Director",
        name: musicDirector.name,
        subtitle: musicDirector.job || "Music Director",
        profile_path: musicDirector.profile_path,
      },
    ].filter(Boolean);
    const similar = (movie.similar?.results || []).map((item) =>
      normalizeMovie(item, genreMap)
    );

    return {
      movie,
      trailer,
      trailerUrl: trailerData.embedUrl || null,
      trailerError: Boolean(trailerData.failed),
      youtubeVideos: availableVideos.filter((v) => v.site === "YouTube" && v.key),
      galleryImages,
      certification,
      director,
      musicDirector,
      writers,
      cast,
      keyCastCrew,
      crew: crew
        .filter((m) =>
          [
            "Director",
            "Screenplay",
            "Writer",
            "Producer",
            "Director of Photography",
            "Original Music Composer",
          ].includes(m.job)
        )
        .slice(0, 8),
      similar,
    };
  }, [movie, trailerData, galleryImages, genreMap]);

  return {
    ...(parsed || {
      movie: null,
      trailer: null,
      trailerUrl: null,
      trailerError: false,
      youtubeVideos: [],
      galleryImages: [],
      certification: null,
      director: null,
      musicDirector: null,
      writers: [],
      cast: [],
      keyCastCrew: [],
      crew: [],
      similar: [],
    }),
    loading,
    error,
    retry,
  };
};

export default useMovieDetails;
