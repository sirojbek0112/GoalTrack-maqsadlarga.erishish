/**
 * Custom cosmic purple/blue mountain, glowing ascending stairs, summit flag,
 * and golden trophy SVG illustration matching the GoalTrack visual direction.
 */
export function HeroArtwork() {
  return (
    <svg
      viewBox="0 0 640 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-cover select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="gt-sun-glow" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
          <stop offset="32%" stopColor="#A855F7" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#4F46E5" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0F0B2E" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="gt-peak-glow" cx="50%" cy="45%" r="48%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0F0B2E" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="gt-mtn-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4338CA" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.95" />
        </linearGradient>

        <linearGradient id="gt-mtn-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#1E164E" />
        </linearGradient>

        <linearGradient id="gt-mtn-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#140F34" />
        </linearGradient>

        <linearGradient id="gt-step-top" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="50%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>

        <linearGradient id="gt-step-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#2E1065" />
        </linearGradient>

        <linearGradient id="gt-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="40%" stopColor="#FACC15" />
          <stop offset="85%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <linearGradient id="gt-gold-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>

        <linearGradient id="gt-flag" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>

        <filter id="gt-soft-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Atmospheric starlight glow orbs */}
      <ellipse cx="325" cy="128" rx="195" ry="118" fill="url(#gt-sun-glow)" />
      <ellipse cx="458" cy="108" rx="135" ry="95" fill="url(#gt-peak-glow)" />

      {/* Subtle twinkling stars */}
      <g fill="#F8FAFC">
        <circle cx="150" cy="40" r="1.4" opacity="0.7" />
        <circle cx="215" cy="24" r="1.8" opacity="0.85" />
        <circle cx="282" cy="48" r="1.2" opacity="0.6" />
        <circle cx="385" cy="30" r="2" opacity="0.9" />
        <circle cx="430" cy="54" r="1.3" opacity="0.65" />
        <circle cx="515" cy="26" r="1.8" opacity="0.8" />
        <circle cx="585" cy="68" r="1.5" opacity="0.7" />
        <circle cx="110" cy="96" r="1.1" opacity="0.5" />
        <circle cx="545" cy="102" r="1.2" opacity="0.55" />
        <circle cx="255" cy="76" r="1.3" opacity="0.7" />
      </g>

      {/* Shooting light streak */}
      <path
        d="M368 26L412 52"
        stroke="rgba(196,181,253,0.45)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Far background mountain range */}
      <path
        d="M150 270 L265 130 L345 190 L435 110 L570 270 Z"
        fill="url(#gt-mtn-back)"
        opacity="0.65"
      />

      {/* Main right summit mountain with flag */}
      <path d="M350 270 L458 76 L575 270 Z" fill="url(#gt-mtn-right)" />
      <path d="M350 270 L458 76 L450 185 L418 270 Z" fill="url(#gt-mtn-left)" />
      {/* Snow/light ridge highlight */}
      <path
        d="M458 76 L432 126 L445 119 L455 132 L468 118 L480 128 Z"
        fill="#E0E7FF"
        opacity="0.6"
      />

      {/* Summit Flag */}
      <g filter="url(#gt-soft-glow)">
        <line
          x1="458"
          y1="77"
          x2="458"
          y2="38"
          stroke="#E0E7FF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M459 40 C474 37, 482 47, 496 42 L494 59 C480 63, 473 54, 459 57 Z"
          fill="url(#gt-flag)"
        />
      </g>

      {/* Misty cloud banks */}
      <g opacity="0.48">
        <ellipse cx="220" cy="242" rx="95" ry="26" fill="#7C3AED" />
        <ellipse cx="520" cy="236" rx="115" ry="30" fill="#4F46E5" />
        <ellipse cx="145" cy="252" rx="80" ry="22" fill="#6366F1" />
        <ellipse cx="420" cy="258" rx="120" ry="24" fill="#A78BFA" opacity="0.45" />
      </g>

      {/* Ascending glowing purple podium steps */}
      <g>
        {/* Bottom wide step */}
        <rect x="210" y="218" width="230" height="44" rx="4" fill="url(#gt-step-face)" />
        <rect x="206" y="212" width="238" height="10" rx="3" fill="url(#gt-step-top)" opacity="0.88" />
        {/* Middle step */}
        <rect x="242" y="190" width="166" height="32" rx="4" fill="url(#gt-step-face)" />
        <rect x="238" y="185" width="174" height="9" rx="3" fill="url(#gt-step-top)" opacity="0.92" />
        {/* Top podium step */}
        <rect x="275" y="162" width="100" height="28" rx="4" fill="url(#gt-step-face)" />
        <rect x="270" y="156" width="110" height="9" rx="3" fill="url(#gt-step-top)" />
        {/* Glowing neon rim highlight under trophy */}
        <ellipse cx="325" cy="156" rx="42" ry="6" fill="#FDE047" opacity="0.55" filter="url(#gt-soft-glow)" />
      </g>

      {/* Golden Trophy Cup */}
      <g transform="translate(267, 50)">
        {/* Halo behind cup */}
        <circle cx="58" cy="48" r="46" fill="#FACC15" opacity="0.22" filter="url(#gt-soft-glow)" />

        {/* Left & Right handles */}
        <path
          d="M28 24 C6 24, 6 58, 30 58"
          stroke="url(#gt-gold)"
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M88 24 C110 24, 110 58, 86 58"
          stroke="url(#gt-gold)"
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Cup body */}
        <path
          d="M24 14 H92 V42 C92 64, 76 76, 58 76 C40 76, 24 64, 24 42 Z"
          fill="url(#gt-gold)"
        />
        {/* Cup rim */}
        <rect x="20" y="10" width="76" height="8" rx="4" fill="#FEF08A" />
        {/* Left glossy reflection */}
        <path
          d="M34 22 H44 V42 C44 54, 48 63, 52 68 C40 64, 34 54, 34 42 Z"
          fill="#FEF9C3"
          opacity="0.5"
        />

        {/* Star engraved on trophy */}
        <path
          d="M58 29 L62 39 L72 39.5 L64.5 46 L66.8 56 L58 50.5 L49.2 56 L51.5 46 L44 39.5 L54 39 Z"
          fill="#FFFFFF"
          opacity="0.92"
        />

        {/* Stem & Base */}
        <rect x="51" y="75" width="14" height="16" rx="2" fill="url(#gt-gold-dark)" />
        <path d="M38 92 H78 L82 100 H34 Z" fill="url(#gt-gold)" />
        <rect x="30" y="99" width="56" height="8" rx="3" fill="#B45309" />
        <rect x="32" y="98" width="52" height="3" rx="1.5" fill="#FDE047" opacity="0.7" />
      </g>
    </svg>
  );
}
