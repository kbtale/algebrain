import { useId } from 'react';

interface AlgebrainLogoProps {
  size?: number;
  className?: string;
}

export function AlgebrainLogo({ size = 34, className = '' }: AlgebrainLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `alg-bg-${uid}`;
  const sheenId = `alg-sheen-${uid}`;
  const curveId = `alg-curve-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>
        <linearGradient id={sheenId} x1="20" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={curveId} x1="9" y1="25" x2="31" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#99f6e4" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill={`url(#${bgId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="34.5"
        height="34.5"
        rx="9.25"
        stroke="#ffffff"
        strokeOpacity="0.36"
        strokeWidth="1.5"
      />
      <path
        d="M5 12C5 7.58172 8.58172 4 13 4H27C31.4183 4 35 7.58172 35 12V14.5C29.5 18.2 10.5 18.2 5 14.5V12Z"
        fill={`url(#${sheenId})`}
      />
      <path
        d="M12.5 29.5L20 11.5L27.5 29.5"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 23.5Q20 17.2 29.5 23.5"
        stroke={`url(#${curveId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20.3" r="2.2" fill="#ffffff" />
    </svg>
  );
}
