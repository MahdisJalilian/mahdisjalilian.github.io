import React, { useId } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface BrandLogoProps {
  compact?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Custom MJ Architectural Monogram Logo for Mahdis Jalilian Studio.
 * Combines interlocking geometric "M" and "J" letterforms with
 * contemporary architectural portal elevation lines and champagne-gold finish.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  light = true,
  size = 'md',
}) => {
  const { content } = useSiteContent();
  const uid = useId().replace(/:/g, '');
  const gradId = `mj-gold-${uid}`;
  const gradSoftId = `mj-gold-soft-${uid}`;

  const dim = size === 'sm' ? 34 : size === 'lg' ? 56 : 44;

  return (
    <div className="group inline-flex items-center gap-3 select-none">
      {/* Bespoke MJ Architectural Monogram Mark */}
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-500 group-hover:scale-[1.04]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EDD7B0" />
            <stop offset="50%" stopColor="var(--studio-gold, #C5A16B)" />
            <stop offset="100%" stopColor="#9A7643" />
          </linearGradient>
          <linearGradient id={gradSoftId} x1="12" y1="54" x2="52" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--studio-gold, #C5A16B)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#EDD7B0" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Outer Chamfered Architectural Frame */}
        <path
          d="M14 4H50L60 14V50L50 60H14L4 50V14L14 4Z"
          fill={light ? 'rgba(23, 25, 28, 0.85)' : 'rgba(243, 240, 233, 0.95)'}
          stroke={`url(#${gradId})`}
          strokeWidth="1.9"
        />

        {/* Delicate Inner Drafting Corner Ticks */}
        <path
          d="M13 20V13H20M44 13H51V20M51 44V51H44M20 51H13V44"
          stroke={`url(#${gradSoftId})`}
          strokeWidth="1.1"
          opacity="0.55"
        />

        {/* Geometric "M" Cantilevered Elevation Form */}
        <path
          d="M16 46V24L24 18L32 30L40 18L48 24V46"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinejoin="miter"
          strokeLinecap="square"
        />

        {/* Central "J" Architectural Axis & Subtle Return Curve */}
        <path
          d="M32 14V44C32 48.2 28.4 50.2 24.4 48.6"
          stroke={`url(#${gradId})`}
          strokeWidth="2.1"
          strokeLinecap="square"
        />

        {/* Fine Ground Datum Line & Apex Diamond */}
        <line x1="14" y1="46" x2="50" y2="46" stroke={`url(#${gradSoftId})`} strokeWidth="1.5" />
        <polygon points="32,8 34.5,11 32,14 29.5,11" fill="#EDD7B0" />
      </svg>

      {!compact && (
        <div className="leading-tight text-right">
          <div
            className={`font-extrabold tracking-tight ${
              size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-[19px]'
            } ${light ? 'text-ivory' : 'text-charcoal'}`}
          >
            {content.brand.nameFirst}{' '}
            <span className="text-gold">{content.brand.nameSecond}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={`h-[1px] w-3 ${light ? 'bg-gold/70' : 'bg-gold-dark/70'}`}
              aria-hidden="true"
            />
            <span
              className={`text-[10px] font-medium tracking-wider ${
                light ? 'text-concrete' : 'text-taupe'
              }`}
            >
              {content.brand.subtitle}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
