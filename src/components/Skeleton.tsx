import React, { useState, useEffect, useRef } from 'react';
import { resolveSafeImage } from '../utils/resolveImage';

interface SkeletonBoxProps {
  className?: string;
  tone?: 'dark' | 'light';
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  className = '',
  tone = 'dark',
}) => {
  return (
    <div
      className={`skeleton-shimmer ${
        tone === 'light' ? 'skeleton-light' : 'skeleton-dark'
      } ${className}`}
      aria-hidden="true"
    />
  );
};

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  tone?: 'dark' | 'light';
  wrapperClassName?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  tone = 'dark',
  className = '',
  wrapperClassName = '',
  style,
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const resolved = resolveSafeImage(src, './my-projects/01-project-living-luxury/cover.webp');

  useEffect(() => {
    setFailed(false);
    // If browser already has the image cached, show it immediately instead of hiding behind skeleton
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [resolved]);

  return (
    <div className={`relative h-full w-full overflow-hidden ${wrapperClassName}`}>
      {!loaded && !failed && (
        <SkeletonBox tone={tone} className="absolute inset-0 h-full w-full rounded-none" />
      )}
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className={`flex h-full w-full items-center justify-center p-4 text-center text-xs ${
            tone === 'light' ? 'bg-ivory-soft text-charcoal/60' : 'bg-charcoal-deep text-concrete'
          }`}
        >
          تصویر در دسترس نیست
        </div>
      ) : (
        <img
          ref={imgRef}
          src={resolved}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(true);
            setFailed(true);
          }}
          className={`${className} transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={style}
          {...rest}
        />
      )}
    </div>
  );
};

export const PageSkeleton: React.FC = () => (
  <div className="min-h-[75vh] bg-charcoal px-5 py-16 sm:px-8 lg:px-12">
    <div className="mx-auto max-w-[1440px] space-y-10">
      <div className="space-y-4">
        <SkeletonBox className="h-6 w-40 rounded-full" />
        <SkeletonBox className="h-12 w-full max-w-xl rounded-lg" />
        <SkeletonBox className="h-5 w-full max-w-2xl rounded-md" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-charcoal-border bg-charcoal-soft"
          >
            <SkeletonBox className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-3 p-5">
              <SkeletonBox className="h-5 w-3/4 rounded" />
              <SkeletonBox className="h-4 w-full rounded" />
              <SkeletonBox className="h-4 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ProjectCardSkeleton: React.FC = () => (
  <div className="overflow-hidden rounded-xl border border-charcoal/10 bg-white shadow-sm">
    <SkeletonBox tone="light" className="aspect-[16/10] w-full rounded-none" />
    <div className="space-y-3 p-6">
      <SkeletonBox tone="light" className="h-3.5 w-1/3 rounded" />
      <SkeletonBox tone="light" className="h-6 w-2/3 rounded" />
      <SkeletonBox tone="light" className="h-4 w-full rounded" />
      <div className="flex items-center justify-between pt-4">
        <div className="flex gap-1.5">
          <SkeletonBox tone="light" className="h-5 w-5 rounded-full" />
          <SkeletonBox tone="light" className="h-5 w-5 rounded-full" />
          <SkeletonBox tone="light" className="h-5 w-5 rounded-full" />
        </div>
        <SkeletonBox tone="light" className="h-4 w-28 rounded" />
      </div>
    </div>
  </div>
);
