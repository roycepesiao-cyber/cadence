import { useId } from 'react';

interface RankBadgeProps {
  rankId: string;
  size?: number;
  className?: string;
}

/**
 * Six distinct metallic SVG emblems for Bronze through Master ranks.
 */
export function RankBadge({ rankId, size = 48, className = '' }: RankBadgeProps) {
  const uid = useId().replace(/:/g, '');

  if (rankId === 'bronze') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`br-${uid}`} x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0B17A" />
            <stop offset="48%" stopColor="#CD7F32" />
            <stop offset="100%" stopColor="#7C3F14" />
          </linearGradient>
        </defs>
        <path
          d="M24 4L40 10.5V23.5C40 33.8 33 41.2 24 44.5C15 41.2 8 33.8 8 23.5V10.5L24 4Z"
          fill={`url(#br-${uid})`}
          stroke="#FFE0C2"
          strokeWidth="1.6"
        />
        <path
          d="M24 9.5L35 14V23C35 30.2 30 35.8 24 38.4C18 35.8 13 30.2 13 23V14L24 9.5Z"
          fill="#5B2C0D"
          fillOpacity="0.35"
        />
        <path
          d="M17 24L24 18L31 24"
          stroke="#FFF1E2"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.5 29.5L24 25L29.5 29.5"
          stroke="#FFD4AE"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (rankId === 'silver') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`si-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <path
          d="M24 4L41 12V24C41 34.5 33.5 41.5 24 44.5C14.5 41.5 7 34.5 7 24V12L24 4Z"
          fill={`url(#si-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        <path
          d="M16 21L24 14.5L32 21M16 28.5L24 22L32 28.5"
          stroke="#1E293B"
          strokeOpacity="0.55"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 20L24 13.5L32 20M16 27.5L24 21L32 27.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (rankId === 'gold') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`go-${uid}`} x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <path
          d="M24 3.5L39 9.5L43 22L36 37.5L24 44.5L12 37.5L5 22L9 9.5L24 3.5Z"
          fill={`url(#go-${uid})`}
          stroke="#FEF9C3"
          strokeWidth="1.6"
        />
        <circle cx="24" cy="24" r="10.5" fill="#92400E" fillOpacity="0.28" stroke="#FEF9C3" strokeWidth="1.4" />
        <path
          d="M24 15.5L26.6 20.8L32.4 21.6L28.2 25.7L29.2 31.5L24 28.7L18.8 31.5L19.8 25.7L15.6 21.6L21.4 20.8L24 15.5Z"
          fill="#FFFBEB"
        />
      </svg>
    );
  }

  if (rankId === 'platinum') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`pl-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CCFBF1" />
            <stop offset="48%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <polygon
          points="24,3 39,10 44,24 39,38 24,45 9,38 4,24 9,10"
          fill={`url(#pl-${uid})`}
          stroke="#F0FDFA"
          strokeWidth="1.6"
        />
        <polygon
          points="24,10 34,16 34,31 24,38 14,31 14,16"
          fill="#134E4A"
          fillOpacity="0.32"
          stroke="#99F6E4"
          strokeWidth="1.3"
        />
        <path d="M24 14L30 24L24 34L18 24L24 14Z" fill="#F0FDFA" />
      </svg>
    );
  }

  if (rankId === 'diamond') {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`di-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
        </defs>
        <path
          d="M15 6H33L44 19L24 44L4 19L15 6Z"
          fill={`url(#di-${uid})`}
          stroke="#F0F9FF"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M4 19H44M15 6L18 19L24 44L30 19L33 6" stroke="#E0F2FE" strokeOpacity="0.7" strokeWidth="1.4" />
        <polygon points="24,13 30,19 24,31 18,19" fill="#FFFFFF" fillOpacity="0.88" />
      </svg>
    );
  }

  // Master
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ma-${uid}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="50%" stopColor="#BE123C" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={`ma-gold-${uid}`} x1="12" y1="10" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M24 3L41 11L44 26L35 40L24 45L13 40L4 26L7 11L24 3Z"
        fill={`url(#ma-${uid})`}
        stroke="#FDE68A"
        strokeWidth="1.8"
      />
      <path
        d="M13 31L15.5 18.5L21 23.5L24 14.5L27 23.5L32.5 18.5L35 31H13Z"
        fill={`url(#ma-gold-${uid})`}
        stroke="#FFFBEB"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="14" y="33" width="20" height="3" rx="1.5" fill="#FDE68A" />
    </svg>
  );
}
