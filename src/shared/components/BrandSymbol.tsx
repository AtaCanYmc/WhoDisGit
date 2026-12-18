import type React from 'react';

/** Fixed proportions. It never shows real data. public/favicon.svg and the app icons use the same geometry. */
export const BrandSymbol: React.FC<{ className?: string }> = ({ className = 'size-8' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="4.5">
      <circle cx="25" cy="36" r="20.5" />
      <circle cx="44" cy="22" r="13.5" />
    </g>
    <path fill="currentColor" d="M31.63 16.60A20.5 20.5 0 0 1 45.49 35.42A13.5 13.5 0 0 1 31.63 16.60Z" />
  </svg>
);
