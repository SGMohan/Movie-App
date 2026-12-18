import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen w-full bg-[#141212] text-white flex items-center justify-center px-6 sm:px-10 lg:px-16 py-12 overflow-hidden">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-8">
        {/* Left Side: Heading, Copy & GO HOME CTA */}
        <div className="space-y-6 text-center lg:text-left max-w-lg mx-auto lg:mx-0">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
            Something went wrong
          </h1>

          <div className="space-y-2 text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
            <p>Sorry, we couldn&apos;t find the page you were looking for.</p>
            <p>
              To return to the MOVIE TINGS homepage, click on the button below.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-8 py-3 rounded bg-white text-[#141212] hover:bg-[#D00000] hover:text-white text-xs sm:text-sm font-bold uppercase tracking-[0.16em] transition-colors duration-200 shadow-lg"
            >
              GO HOME
            </Link>
          </div>
        </div>

        {/* Right Side: Line-Art Hanging 404 Screen Illustration */}
        <div className="flex items-center justify-center">
          <svg
            viewBox="0 0 460 440"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Hanging 404 screen illustration"
            className="w-full max-w-[320px] sm:max-w-[390px] lg:max-w-[440px] h-auto"
          >
            {/* Ceiling Mounting Plate */}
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

            {/* Tilted Hanging TV / Cinema Screen */}
            <g transform="rotate(-8 230 220)">
              {/* Top Bracket Ring */}
              <path
                d="M216 118 C216 106, 244 106, 244 118"
                stroke="#D4D4D8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Outer TV Frame */}
              <rect
                x="72"
                y="120"
                width="316"
                height="204"
                rx="14"
                fill="#1A1818"
                stroke="#E4E4E7"
                strokeWidth="3"
              />
              {/* Inner Screen Bezel */}
              <rect
                x="90"
                y="138"
                width="280"
                height="156"
                rx="6"
                fill="#111010"
                stroke="#71717A"
                strokeWidth="2"
              />
              {/* Subtle Scanline Accents */}
              <line
                x1="106"
                y1="158"
                x2="152"
                y2="158"
                stroke="#3F3F46"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="312"
                y1="274"
                x2="354"
                y2="274"
                stroke="#3F3F46"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Large 404 Inside Screen */}
              <text
                x="230"
                y="236"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Anton, Outfit, Arial Black, sans-serif"
                fontSize="82"
                letterSpacing="6"
              >
                404
              </text>

              {/* Small Power Indicator Dot */}
              <circle cx="358" cy="309" r="3.5" fill="#D00000" />
            </g>

            {/* Dangling Cable Details Beneath Tilted Screen */}
            <path
              d="M170 332 C164 366, 198 372, 192 402"
              stroke="#A0A0A0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="186"
              y="402"
              width="12"
              height="14"
              rx="2"
              stroke="#D4D4D8"
              strokeWidth="2"
            />
            <line
              x1="189"
              y1="416"
              x2="189"
              y2="424"
              stroke="#D4D4D8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="195"
              y1="416"
              x2="195"
              y2="424"
              stroke="#D4D4D8"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Minimal Error Exclamation Icon Near Bottom */}
            <g transform="translate(274, 376)">
              <circle
                cx="18"
                cy="18"
                r="16"
                stroke="#D00000"
                strokeWidth="2.5"
              />
              <line
                x1="18"
                y1="10"
                x2="18"
                y2="20"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="18" cy="25.5" r="1.5" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
