import React, { useId } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface BrandLogoProps {
  compact?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Custom Japandi Curve & Plinth Logo for Mahdis Jalilian Studio (Design #05).
 * Pairs a solid architectural vertical plinth with a soft quarter-arch
 * form and champagne-gold finish, adapting to both dark and light surfaces.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  light = true,
  size = 'md',
}) => {
  const { content } = useSiteContent();
  const uid = useId().replace(/:/g, '');
  const gradId = `mj-gold-${uid}`;

  const dim = size === 'sm' ? 34 : size === 'lg' ? 56 : 44;
  const plinthColor = light ? '#F3F0E9' : '#17191C';
  const cutoutColor = light ? '#17191C' : '#F3F0E9';

  return (
    <div className="group inline-flex items-center gap-3 select-none">
      {/* Japandi Curve & Plinth Mark */}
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
          <linearGradient id={gradId} x1="32" y1="11" x2="54" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6CC9F" />
            <stop offset="55%" stopColor="var(--studio-gold, #C5A16B)" />
            <stop offset="100%" stopColor="#A27C44" />
          </linearGradient>
        </defs>

        {/* Solid Architectural Plinth */}
        <path d="M14 52V14H28V52H14Z" fill={plinthColor} />

        {/* Soft Quarter-Arch Form */}
        <path d="M32 52V30C32 19.5 40.5 11 51 11V52H32Z" fill={`url(#${gradId})`} />

        {/* Inner Arch Cutout Line */}
        <path
          d="M38 52V36C38 29.4 43.4 24 50 24"
          stroke={cutoutColor}
          strokeWidth="2.4"
          strokeLinecap="square"
        />

        {/* Ground Datum Bar & Focal Dot */}
        <rect x="10" y="52" width="44" height="3.2" fill={`url(#${gradId})`} />
        <circle cx="21" cy="24" r="3" fill={`url(#${gradId})`} />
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
