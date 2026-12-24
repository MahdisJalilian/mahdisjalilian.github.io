import React from 'react';

export const SoftwareBadgeIcon: React.FC<{
  name: '3ds Max' | 'Revit' | 'AutoCAD' | 'V-Ray';
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, size = 'md' }) => {
  const dim = size === 'sm' ? 28 : size === 'lg' ? 52 : 38;

  if (name === '3ds Max') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id="maxGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2EE6C8" />
            <stop offset="1" stopColor="#0C827D" />
          </linearGradient>
        </defs>
        <path
          d="M11 10.5C15.5 7 26.5 6.5 32.5 11.5C37 15.2 35.5 22.5 28 24.5C35.8 25.8 39 33 34 38.5C28 45 15.5 43.5 10.5 38L16 32.8C19 36.2 24.5 36.5 27.5 33.8C30 31.4 28.8 27.5 22 27.5H19V21.5H22.2C27.2 21.5 28.5 18.2 26 16C23.5 13.8 18.5 14 15.8 16.5L11 10.5Z"
          fill="url(#maxGrad)"
        />
      </svg>
    );
  }

  if (name === 'Revit') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id="revitGrad" x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F9CF9" />
            <stop offset="1" stopColor="#1E52A8" />
          </linearGradient>
        </defs>
        <path d="M12 8H28C34.5 8 38.5 12.2 38.5 18C38.5 22.6 36 26.2 31.8 27.4L39.5 40H30.5L23.8 28.5H20V40H12V8Z" fill="url(#revitGrad)" />
        <path d="M20 14.8V22H26.8C29.4 22 30.8 20.5 30.8 18.4C30.8 16.3 29.4 14.8 26.8 14.8H20Z" fill="#17191C" />
      </svg>
    );
  }

  if (name === 'AutoCAD') {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id="cadGrad" x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F04F5E" />
            <stop offset="1" stopColor="#A61D2A" />
          </linearGradient>
        </defs>
        <path d="M21.5 8H26.5L39.5 40H31.2L28.5 32.8H19.5L16.8 40H8.5L21.5 8Z" fill="url(#cadGrad)" />
        <path d="M24 16.5L21.2 26.2H26.8L24 16.5Z" fill="#17191C" />
      </svg>
    );
  }

  // V-Ray stylized glossy sphere
  return (
    <svg width={dim} height={dim} viewBox="0 0 48 48" fill="none">
      <defs>
        <radialGradient id="vrayGrad" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#A5D8FF" />
          <stop offset="45%" stopColor="#3B79B8" />
          <stop offset="100%" stopColor="#142947" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="16.5" fill="url(#vrayGrad)" />
      <path d="M14.5 18.5C17 13.5 23 11 28.5 12.2" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
      <path d="M17.5 18.5L24 31L30.5 18.5" stroke="#F3F0E9" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
