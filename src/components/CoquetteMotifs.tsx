interface MotifProps {
  className?: string;
}

export function RibbonBow({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 11.6C10 8 5.5 6 4 7.2s-.7 6.6 1 7.4 5.2-.5 7-3zM12 11.6c2-3.6 6.5-5.6 8-4.4s.7 6.6-1 7.4-5.2-.5-7-3z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <circle cx="12" cy="11.8" r="1.8" fill="currentColor" />
      <path d="M11 13.3 8.4 20.2M13 13.3l2.6 6.9" />
    </svg>
  );
}

export function PearlIcon({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.1 10.3a4.4 4.4 0 0 1 3.5-3.1" strokeWidth="2" />
      <circle cx="15.6" cy="15.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TiaraIcon({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.6 17 5 8.6l4 4.6L12 6.2l3 7 4-4.6 1.4 8.4z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M4 20h16" />
      <circle cx="12" cy="3.8" r="1.3" fill="currentColor" />
      <circle cx="5" cy="7.2" r="0.9" fill="currentColor" />
      <circle cx="19" cy="7.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function BlossomIcon({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <g fill="currentColor" fillOpacity="0.16">
        <circle cx="12" cy="7.6" r="3" />
        <circle cx="16.3" cy="10.7" r="3" />
        <circle cx="14.6" cy="15.7" r="3" />
        <circle cx="9.4" cy="15.7" r="3" />
        <circle cx="7.7" cy="10.7" r="3" />
      </g>
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SwanIcon({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 13.8c1.4 3.6 4.9 5.6 8.8 5.6 4.2 0 7-2.6 7.6-6.5-2.2 1.7-5 1.8-8.1.1"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M11.8 13c1.6-1.3 2-3.3.9-4.6-1.2-1.5-1.3-3.3 0-4.3 1.2-.9 2.8-.4 3.3.9l2.2.7-2.3.5" />
    </svg>
  );
}

export function HeartCheckIcon({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M9 11.6l2 2 4-4" />
    </svg>
  );
}

export function SparkleMotif({ className = 'h-5 w-5' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 4.5l1.8 5.4 5.4 1.8-5.4 1.8L11 18.9l-1.8-5.4-5.4-1.8 5.4-1.8z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M18.5 3v3.4M16.8 4.7h3.4M18.6 16.5v2.6M17.3 17.8h2.6" />
    </svg>
  );
}
