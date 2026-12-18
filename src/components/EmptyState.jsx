import PropTypes from "prop-types";

const EmptyState = ({
  title = "No Movies Found",
  description = "We couldn't find any movies matching your search.",
  secondaryDescription = "Try adjusting your search or changing your filters to discover more movies.",
  actionLabel = "EXPLORE MOVIES",
  onAction,
}) => {
  return (
    <section
      aria-label="No movies found"
      className="w-full rounded-2xl bg-[#141212] text-white border border-white/10 px-6 sm:px-10 lg:px-16 py-12 sm:py-16 overflow-hidden animate-fadeIn"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-12">
        {/* Left Side: Heading, Description & EXPLORE MOVIES CTA */}
        <div className="space-y-5 text-center lg:text-left max-w-md mx-auto lg:mx-0 order-2 lg:order-1">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            {title}
          </h2>

          <div className="space-y-2 text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
            <p>{description}</p>
            {secondaryDescription && <p>{secondaryDescription}</p>}
          </div>

          {onAction && actionLabel && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center justify-center px-7 py-3 rounded bg-white text-[#141212] hover:bg-[#D00000] hover:text-white text-xs sm:text-sm font-bold uppercase tracking-[0.16em] transition-colors duration-200 shadow-lg cursor-pointer"
              >
                {actionLabel}
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Line-Art Hanging Cinema Screen + Search / Broken Film Illustration */}
        <div className="flex items-center justify-center order-1 lg:order-2">
          <svg
            viewBox="0 0 460 410"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Empty cinema screen search illustration"
            className="w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[390px] h-auto"
          >
            {/* Ceiling Mounting Bar */}
            <line
              x1="190"
              y1="14"
              x2="270"
              y2="14"
              stroke="#A0A0A0"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Hanging Chain Links */}
            <rect
              x="224"
              y="18"
              width="12"
              height="24"
              rx="6"
              stroke="#D4D4D8"
              strokeWidth="2.5"
            />
            <line
              x1="230"
              y1="38"
              x2="230"
              y2="56"
              stroke="#D4D4D8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="224"
              y="52"
              width="12"
              height="24"
              rx="6"
              stroke="#D4D4D8"
              strokeWidth="2.5"
            />
            <line
              x1="230"
              y1="72"
              x2="230"
              y2="92"
              stroke="#D4D4D8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="224"
              y="88"
              width="12"
              height="24"
              rx="6"
              stroke="#D4D4D8"
              strokeWidth="2.5"
            />

            {/* Tilted Hanging Cinema Screen */}
            <g transform="rotate(-7 230 215)">
              {/* Top Bracket Loop */}
              <path
                d="M216 116 C216 104, 244 104, 244 116"
                stroke="#D4D4D8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Outer Frame */}
              <rect
                x="72"
                y="118"
                width="316"
                height="200"
                rx="14"
                fill="#1A1818"
                stroke="#E4E4E7"
                strokeWidth="3"
              />

              {/* Inner Screen Bezel */}
              <rect
                x="90"
                y="136"
                width="280"
                height="154"
                rx="6"
                fill="#111010"
                stroke="#71717A"
                strokeWidth="2"
              />

              {/* Subtle Film Strip Sprockets Left & Right */}
              <rect x="98" y="148" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="98" y="168" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="98" y="188" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="98" y="250" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="98" y="270" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />

              <rect x="354" y="148" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="354" y="168" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="354" y="188" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="354" y="250" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />
              <rect x="354" y="270" width="8" height="10" rx="1.5" stroke="#3F3F46" strokeWidth="1.5" />

              {/* Search Lens + Film Reel Inside Screen */}
              <circle
                cx="222"
                cy="208"
                r="34"
                stroke="#E4E4E7"
                strokeWidth="3"
              />
              <circle
                cx="222"
                cy="208"
                r="16"
                stroke="#71717A"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Red Empty-Film Slash Accent Inside Lens */}
              <line
                x1="206"
                y1="224"
                x2="238"
                y2="192"
                stroke="#D00000"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Magnifying Glass Handle */}
              <line
                x1="247"
                y1="233"
                x2="272"
                y2="258"
                stroke="#E4E4E7"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Red Screen Status Dot */}
              <circle cx="348" cy="304" r="4" fill="#D00000" />
            </g>

            {/* Minimal Loose Cable & Empty Film Note Below */}
            <path
              d="M150 326 C140 352, 166 362, 164 382"
              stroke="#52525B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="164" cy="388" r="5" stroke="#D00000" strokeWidth="2" />
            <circle cx="292" cy="378" r="10" stroke="#52525B" strokeWidth="2" />
            <line
              x1="288"
              y1="374"
              x2="296"
              y2="382"
              stroke="#D00000"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="296"
              y1="374"
              x2="288"
              y2="382"
              stroke="#D00000"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
};

EmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  secondaryDescription: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
};

export default EmptyState;
