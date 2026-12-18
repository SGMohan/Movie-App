import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import PropTypes from "prop-types";

let ytApiPromise = null;

const loadYouTubeIframeAPI = () => {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    let settled = false;
    let pollTimer = null;
    let timeoutTimer = null;

    const finish = (YT) => {
      if (settled) return;
      settled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
      resolve(YT);
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
      ytApiPromise = null;
      reject(err);
    };

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === "function") prevCallback();
      if (window.YT && window.YT.Player) finish(window.YT);
    };

    pollTimer = setInterval(() => {
      if (window.YT && window.YT.Player) {
        finish(window.YT);
      }
    }, 100);

    timeoutTimer = setTimeout(() => {
      fail(new Error("YouTube IFrame API timed out"));
    }, 12000);

    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => fail(new Error("YouTube IFrame API failed to load"));
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
};

const calculateCoverSize = (heroWidth, heroHeight) => {
  const videoRatio = 16 / 9;
  const heroRatio = heroWidth / heroHeight;

  if (heroRatio > videoRatio) {
    return {
      width: Math.ceil(heroWidth),
      height: Math.ceil(heroWidth / videoRatio),
    };
  }

  return {
    width: Math.ceil(heroHeight * videoRatio),
    height: Math.ceil(heroHeight),
  };
};

const BackgroundTrailer = forwardRef(
  (
    {
      videoKey,
      videoSite = "YouTube",
      embedUrl = null,
      backdropUrl,
      title,
      autoPlay = false,
      isMuted = true,
      isPlaying = false,
      hasStarted = false,
      onAvailabilityChange,
      onPlaybackChange,
      onPlaybackStateChange,
      onMuteChange,
    },
    ref
  ) => {
    const containerRef = useRef(null);
    const playerHostRef = useRef(null);
    const playerRef = useRef(null);
    const playerReadyRef = useRef(false);
    const pendingPlayRef = useRef(false);
    const sawBufferingRef = useRef(false);
    const mutedFallbackTriedRef = useRef(false);
    const playWatchdogRef = useRef(null);
    const initializedKeyRef = useRef(null);

    const [videoVisible, setVideoVisible] = useState(false);
    const [videoFailed, setVideoFailed] = useState(false);

    const autoPlayRef = useRef(autoPlay);
    const isPlayingRef = useRef(isPlaying);
    const hasStartedRef = useRef(hasStarted);
    const isMutedRef = useRef(isMuted);
    const onAvailabilityRef = useRef(onAvailabilityChange);
    const onPlaybackRef = useRef(onPlaybackChange);
    const onPlaybackStateRef = useRef(onPlaybackStateChange);
    const onMuteChangeRef = useRef(onMuteChange);

    autoPlayRef.current = autoPlay;
    isPlayingRef.current = isPlaying;
    hasStartedRef.current = hasStarted;
    isMutedRef.current = isMuted;
    onAvailabilityRef.current = onAvailabilityChange;
    onPlaybackRef.current = onPlaybackChange;
    onPlaybackStateRef.current = onPlaybackStateChange;
    onMuteChangeRef.current = onMuteChange;

    const clearPlayWatchdog = useCallback(() => {
      if (playWatchdogRef.current) {
        clearTimeout(playWatchdogRef.current);
        playWatchdogRef.current = null;
      }
    }, []);

    const schedulePlayWatchdog = useCallback(() => {
      clearPlayWatchdog();
      playWatchdogRef.current = setTimeout(() => {
        const player = playerRef.current;
        if (!player || !playerReadyRef.current || !isPlayingRef.current) return;

        try {
          const state =
            typeof player.getPlayerState === "function"
              ? player.getPlayerState()
              : null;

          if (state === 1) {
            setVideoVisible(true);
            onPlaybackRef.current?.(true);
            onPlaybackStateRef.current?.("playing");
            return;
          }

          if (!mutedFallbackTriedRef.current && state !== 3) {
            mutedFallbackTriedRef.current = true;
            player.mute?.();
            onMuteChangeRef.current?.(true);
            player.playVideo?.();
            schedulePlayWatchdog();
            return;
          }

          if (state !== 1 && state !== 3) {
            setVideoVisible(false);
            onPlaybackRef.current?.(false);
            onPlaybackStateRef.current?.("paused");
          }
        } catch {
          // Ignore transient YT API errors
        }
      }, 1500);
    }, [clearPlayWatchdog]);

    useImperativeHandle(ref, () => ({
      play: () => {
        const player = playerRef.current;
        if (
          !player ||
          !playerReadyRef.current ||
          typeof player.playVideo !== "function"
        ) {
          pendingPlayRef.current = true;
          return;
        }
        try {
          pendingPlayRef.current = false;
          sawBufferingRef.current = false;
          const state =
            typeof player.getPlayerState === "function"
              ? player.getPlayerState()
              : null;

          if (state === 1) {
            setVideoVisible(true);
            onPlaybackRef.current?.(true);
            onPlaybackStateRef.current?.("playing");
            return;
          }

          if (state === 0 && typeof player.seekTo === "function") {
            player.seekTo(0);
          }

          if (isMutedRef.current) {
            player.mute?.();
          } else {
            player.unMute?.();
            player.setVolume?.(100);
          }

          player.playVideo();
          schedulePlayWatchdog();
        } catch {
          // Ignore if player not ready yet
        }
      },
      pause: () => {
        pendingPlayRef.current = false;
        clearPlayWatchdog();
        const player = playerRef.current;
        if (
          !player ||
          !playerReadyRef.current ||
          typeof player.pauseVideo !== "function"
        ) {
          return;
        }
        try {
          player.pauseVideo();
        } catch {
          // Ignore if player not ready yet
        }
      },
      setMuted: (muted) => {
        const player = playerRef.current;
        if (!player || !playerReadyRef.current) return;
        try {
          if (muted) {
            player.mute?.();
          } else {
            player.unMute?.();
            player.setVolume?.(100);
          }
        } catch {
          // Ignore if player not ready yet
        }
      },
    }));

    useEffect(() => {
      if (!videoKey || videoSite !== "YouTube" || !embedUrl) {
        initializedKeyRef.current = null;
        setVideoVisible(false);
        setVideoFailed(true);
        onAvailabilityRef.current?.(false);
        onPlaybackRef.current?.(false);
        onPlaybackStateRef.current?.("idle");
        return undefined;
      }

      let cancelled = false;
      let resizeObserver = null;
      let rafId = null;

      playerReadyRef.current = false;
      pendingPlayRef.current = false;
      sawBufferingRef.current = false;
      mutedFallbackTriedRef.current = false;
      clearPlayWatchdog();
      setVideoVisible(false);
      setVideoFailed(false);

      const getHeroElement = () =>
        containerRef.current?.closest(".trailer-hero") || containerRef.current;

      const syncPlayerDimensions = () => {
        const hero = getHeroElement();
        const player = playerRef.current;
        if (!hero || !player) return;

        const rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const { width, height } = calculateCoverSize(rect.width, rect.height);

        if (typeof player.setSize === "function") {
          try {
            player.setSize(width, height);
          } catch {
            // Ignore resize before ready
          }
        }

        const iframe =
          player.getIframe?.() ||
          playerHostRef.current?.querySelector("iframe");

        if (iframe) {
          iframe.style.position = "absolute";
          iframe.style.top = "50%";
          iframe.style.left = "50%";
          iframe.style.width = `${width}px`;
          iframe.style.height = `${height}px`;
          iframe.style.maxWidth = "none";
          iframe.style.maxHeight = "none";
          iframe.style.transform = "translate(-50%, -50%)";
          iframe.style.border = "0";
          iframe.style.pointerEvents = "none";
        }
      };

      const initWhenMeasurable = (YT) => {
        if (cancelled || !playerHostRef.current || !containerRef.current) return;

        const hero = getHeroElement();
        const rect = hero?.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) {
          rafId = requestAnimationFrame(() => initWhenMeasurable(YT));
          return;
        }

        if (initializedKeyRef.current === videoKey && playerRef.current) {
          return;
        }
        initializedKeyRef.current = videoKey;

        const { width, height } = calculateCoverSize(rect.width, rect.height);

        playerHostRef.current.innerHTML = "";
        const mountNode = document.createElement("div");
        playerHostRef.current.appendChild(mountNode);

        playerRef.current = new YT.Player(mountNode, {
          width,
          height,
          videoId: videoKey,
          playerVars: {
            autoplay: autoPlayRef.current || isPlayingRef.current ? 1 : 0,
            mute: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerReadyRef.current = true;
              syncPlayerDimensions();
              if (isMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
                event.target.setVolume(100);
              }
              onAvailabilityRef.current?.(true);
              const shouldStart =
                autoPlayRef.current ||
                isPlayingRef.current ||
                pendingPlayRef.current;
              pendingPlayRef.current = false;
              if (shouldStart) {
                const currentState =
                  typeof event.target.getPlayerState === "function"
                    ? event.target.getPlayerState()
                    : null;
                if (currentState === YT.PlayerState.PLAYING) {
                  clearPlayWatchdog();
                  syncPlayerDimensions();
                  setVideoVisible(true);
                  onPlaybackRef.current?.(true);
                  onPlaybackStateRef.current?.("playing");
                } else {
                  event.target.playVideo();
                  schedulePlayWatchdog();
                }
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                clearPlayWatchdog();
                sawBufferingRef.current = false;
                syncPlayerDimensions();
                setVideoVisible(true);
                onPlaybackRef.current?.(true);
                onPlaybackStateRef.current?.("playing");
              } else if (event.data === YT.PlayerState.BUFFERING) {
                sawBufferingRef.current = true;
                if (isPlayingRef.current) {
                  schedulePlayWatchdog();
                }
              } else if (
                event.data === YT.PlayerState.UNSTARTED ||
                event.data === YT.PlayerState.CUED
              ) {
                if (isPlayingRef.current && sawBufferingRef.current) {
                  sawBufferingRef.current = false;
                  if (!mutedFallbackTriedRef.current) {
                    mutedFallbackTriedRef.current = true;
                    event.target.mute?.();
                    onMuteChangeRef.current?.(true);
                    event.target.playVideo?.();
                    schedulePlayWatchdog();
                  } else {
                    clearPlayWatchdog();
                    setVideoVisible(false);
                    onPlaybackRef.current?.(false);
                    onPlaybackStateRef.current?.("paused");
                  }
                }
              } else if (event.data === YT.PlayerState.PAUSED) {
                clearPlayWatchdog();
                sawBufferingRef.current = false;
                setVideoVisible(false);
                onPlaybackRef.current?.(false);
                onPlaybackStateRef.current?.("paused");
              } else if (event.data === YT.PlayerState.ENDED) {
                clearPlayWatchdog();
                sawBufferingRef.current = false;
                setVideoVisible(false);
                onPlaybackRef.current?.(false);
                onPlaybackStateRef.current?.("ended");
              }
            },
            onError: () => {
              if (cancelled) return;
              clearPlayWatchdog();
              pendingPlayRef.current = false;
              setVideoFailed(true);
              setVideoVisible(false);
              onAvailabilityRef.current?.(false);
              onPlaybackRef.current?.(false);
              onPlaybackStateRef.current?.("idle");
            },
          },
        });
        syncPlayerDimensions();
        if (typeof ResizeObserver !== "undefined" && hero) {
          resizeObserver = new ResizeObserver(syncPlayerDimensions);
          resizeObserver.observe(hero);
        }
      };
      loadYouTubeIframeAPI()
        .then((YT) => {
          if (cancelled) return;
          initWhenMeasurable(YT);
          window.addEventListener("resize", syncPlayerDimensions);
          window.addEventListener("orientationchange", syncPlayerDimensions);
        })
        .catch(() => {
          if (!cancelled) {
            setVideoFailed(true);
            setVideoVisible(false);
            onAvailabilityRef.current?.(false);
            onPlaybackRef.current?.(false);
            onPlaybackStateRef.current?.("idle");
          }
        });
      return () => {
        cancelled = true;
        playerReadyRef.current = false;
        pendingPlayRef.current = false;
        sawBufferingRef.current = false;
        mutedFallbackTriedRef.current = false;
        clearPlayWatchdog();
        initializedKeyRef.current = null;
        if (rafId) cancelAnimationFrame(rafId);
        if (resizeObserver) resizeObserver.disconnect();
        window.removeEventListener("resize", syncPlayerDimensions);
        window.removeEventListener("orientationchange", syncPlayerDimensions);
        onPlaybackStateRef.current?.("idle");
        if (
          playerRef.current &&
          typeof playerRef.current.destroy === "function"
        ) {
          try {
            playerRef.current.destroy();
          } catch {
            // Ignore YT teardown errors on unmount
          }
        }
        playerRef.current = null;
      };
    }, [videoKey, videoSite, embedUrl, clearPlayWatchdog, schedulePlayWatchdog]);
    useEffect(() => {
      const player = playerRef.current;
      if (
        !player ||
        !playerReadyRef.current ||
        typeof player.mute !== "function"
      ) {
        return;
      }
      try {
        if (isMuted) {
          player.mute();
        } else {
          player.unMute();
          player.setVolume(100);
        }
      } catch {
        // Ignore if player not ready yet
      }
    }, [isMuted]);
    useEffect(() => {
      const player = playerRef.current;
      if (
        !player ||
        !playerReadyRef.current ||
        typeof player.playVideo !== "function"
      ) {
        if (isPlaying) {
          pendingPlayRef.current = true;
        } else {
          pendingPlayRef.current = false;
          clearPlayWatchdog();
        }
        return;
      }
      try {
        const state =
          typeof player.getPlayerState === "function"
            ? player.getPlayerState()
            : null;
        if (isPlaying) {
          if (state === 1) {
            clearPlayWatchdog();
            setVideoVisible(true);
            return;
          }
          if (state === 3) {
            schedulePlayWatchdog();
            return;
          }
          if (state === 0 && typeof player.seekTo === "function") {
            player.seekTo(0);
          }
          if (isMutedRef.current) {
            player.mute?.();
          } else {
            player.unMute?.();
            player.setVolume?.(100);
          }
          player.playVideo();
          schedulePlayWatchdog();
        } else {
          clearPlayWatchdog();
          mutedFallbackTriedRef.current = false;
          setVideoVisible(false);
          if (state === 1 || state === 3) {
            player.pauseVideo();
          }
        }
      } catch {
        // Ignore if player not ready yet
      }
    }, [isPlaying, clearPlayWatchdog, schedulePlayWatchdog]);
    const showActiveVideo =
      hasStarted && isPlaying && videoVisible && !videoFailed;

    return (
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 w-full h-full overflow-hidden bg-black"
      >
        {/* YouTube Player Layer */}
        {!videoFailed && videoKey && videoSite === "YouTube" && (
          <div
            ref={playerHostRef}
            className={`pointer-events-none absolute inset-0 h-full w-full overflow-hidden transition-opacity duration-300 ${
              showActiveVideo ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Cover Image & Edge Gradients (Hidden while trailer plays) */}
        {!showActiveVideo && backdropUrl && (
          <>
            <img
              src={backdropUrl}
              alt={title}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/75 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#E8E8E8] dark:from-[#080808] via-black/35 to-transparent" />
          </>
        )}
      </div>
    );
  }
);

BackgroundTrailer.displayName = "BackgroundTrailer";
BackgroundTrailer.propTypes = {
  videoKey: PropTypes.string,
  videoSite: PropTypes.string,
  embedUrl: PropTypes.string,
  backdropUrl: PropTypes.string,
  title: PropTypes.string.isRequired,
  autoPlay: PropTypes.bool,
  isMuted: PropTypes.bool,
  isPlaying: PropTypes.bool,
  hasStarted: PropTypes.bool,
  onAvailabilityChange: PropTypes.func,
  onPlaybackChange: PropTypes.func,
  onPlaybackStateChange: PropTypes.func,
  onMuteChange: PropTypes.func,
};
export default BackgroundTrailer;