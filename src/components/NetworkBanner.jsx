import { useEffect, useState } from "react";
import { FiWifiOff, FiLoader } from "react-icons/fi";
import {
  getNetworkSnapshot,
  subscribeNetworkStatus,
} from "../utils/network";

const NetworkBanner = () => {
  const [status, setStatus] = useState(getNetworkSnapshot);

  useEffect(() => subscribeNetworkStatus(setStatus), []);

  if (status.isOnline && !status.isSlow) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[60] max-w-xs sm:max-w-sm pointer-events-none"
    >
      <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-[#C5C5C5] dark:border-white/15 bg-[#F0F0F0]/95 dark:bg-[#141414]/95 px-3.5 py-2 text-xs font-medium text-[#181818] dark:text-white shadow-lg backdrop-blur-md animate-fadeIn">
        {!status.isOnline ? (
          <>
            <FiWifiOff className="text-[#D00000] shrink-0 text-sm" />
            <span>You&apos;re offline — cached items remain available.</span>
          </>
        ) : (
          <>
            <FiLoader className="text-[#D00000] shrink-0 text-sm animate-spin" />
            <span>Slow connection detected — loading movie data...</span>
          </>
        )}
      </div>
    </div>
  );
};

export default NetworkBanner;
