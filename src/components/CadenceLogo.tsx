interface CadenceLogoProps {
  className?: string;
}

/**
 * Custom geometric Cadence brand mark: a precision rhythmic pulse inside a glass squircle.
 */
export function CadenceLogo({ className = 'h-8 w-8' }: CadenceLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cadence-bg-grad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F47292" />
          <stop offset="55%" stopColor="#D64472" />
          <stop offset="100%" stopColor="#9D224E" />
        </linearGradient>
        <linearGradient id="cadence-gloss" x1="20" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#cadence-bg-grad)" />
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="10.5"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <path d="M3 12C3 6.477 7.477 2 13 2H27C32.523 2 37 6.477 37 12V16C28 19 12 19 3 16V12Z" fill="url(#cadence-gloss)" />

      {/* Outer rhythmic C arc */}
      <path
        d="M27.2 13.5C25.5 11.4 22.9 10.2 20 10.2C14.6 10.2 10.2 14.6 10.2 20C10.2 25.4 14.6 29.8 20 29.8C22.9 29.8 25.5 28.6 27.2 26.5"
        stroke="#FFFFFF"
        strokeWidth="3.1"
        strokeLinecap="round"
      />

      {/* Inner cadence pulse bars */}
      <path
        d="M15.8 20H18.4L20.3 15.6L22.5 24.4L24.5 20H28.8"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
