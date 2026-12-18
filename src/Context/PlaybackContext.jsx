import { createContext, useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";

const PlaybackContext = createContext({
  playbackStatus: "idle",
  isTrailerPlaying: false,
  isTrailerPaused: false,
  isTrailerEnded: false,
  setPlaybackStatus: () => {},
});

export const PlaybackProvider = ({ children }) => {
  const [playbackStatus, setPlaybackStatus] = useState("idle");

  const value = useMemo(
    () => ({
      playbackStatus,
      isTrailerPlaying: playbackStatus === "playing",
      isTrailerPaused: playbackStatus === "paused",
      isTrailerEnded: playbackStatus === "ended",
      setPlaybackStatus,
    }),
    [playbackStatus]
  );

  return (
    <PlaybackContext.Provider value={value}>
      {children}
    </PlaybackContext.Provider>
  );
};

PlaybackProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const usePlayback = () => useContext(PlaybackContext);
