import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface BrandLogoProps {
  compact?: boolean;
  light?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, light = true }) => {
  const { content } = useSiteContent();

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Geometric gold architectural emblem */}
      <svg
        width={compact ? 32 : 40}
        height={compact ? 36 : 44}
        viewBox="0 0 44 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path d="M14 44V10L24 4L34 14V44" stroke="var(--studio-gold, #C5A16B)" strokeWidth="2.1" />
        <path d="M6 44V22L14 16" stroke="var(--studio-gold, #C5A16B)" strokeWidth="1.9" />
        <path d="M24 4V44" stroke="var(--studio-gold, #C5A16B)" strokeWidth="1.8" />
        <path d="M18 15V44M29 18V44" stroke="#D8BC8E" strokeWidth="1.2" opacity="0.85" />
        <path d="M34 26L40 30V44" stroke="var(--studio-gold, #C5A16B)" strokeWidth="1.8" />
        <line x1="2" y1="44" x2="42" y2="44" stroke="var(--studio-gold, #C5A16B)" strokeWidth="1.6" />
      </svg>

      {!compact && (
        <div className="leading-tight text-right">
          <div
            className={`text-lg font-extrabold tracking-tight sm:text-xl ${
              light ? 'text-ivory' : 'text-charcoal'
            }`}
          >
            {content.brand.nameFirst}{' '}
            <span className="text-gold">{content.brand.nameSecond}</span>
          </div>
          <div
            className={`text-[10px] font-normal tracking-wide ${
              light ? 'text-concrete' : 'text-taupe'
            }`}
          >
            {content.brand.subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
