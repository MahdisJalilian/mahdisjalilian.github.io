import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, ZoomIn, ZoomOut } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

export interface LightboxImage {
  src: string;
  title: string;
  subtitle?: string;
  filterCss?: string;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  initialIndex: number;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

  const current = images[index];

  const prev = () => {
    setZoom(1);
    setIndex((i) => {
      const nextIdx = (i - 1 + images.length) % images.length;
      trackEvent('image_nav', images[nextIdx]?.title || '', { elementId: 'lightbox:prev' });
      return nextIdx;
    });
  };
  const next = () => {
    setZoom(1);
    setIndex((i) => {
      const nextIdx = (i + 1) % images.length;
      trackEvent('image_nav', images[nextIdx]?.title || '', { elementId: 'lightbox:next' });
      return nextIdx;
    });
  };

  useEffect(() => {
    trackEvent('lightbox_open', current?.title || '');
  }, [current?.title]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') next();
      if (e.key === 'ArrowRight') prev();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previousFocus?.focus?.();
    };
  }, [images.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-md"
    >
      {/* Top bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4"
      >
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ivory">{current.title}</div>
          {current.subtitle && <div className="truncate text-xs text-concrete">{current.subtitle}</div>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="ml-2 font-mono text-xs text-gold tabular-nums sm:ml-3">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            className="rounded-full border border-white/15 p-2 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="کوچک‌نمایی"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom((z) => {
                const nz = Math.min(3, Number((z + 0.5).toFixed(1)));
                if (nz > 1) trackEvent('image_zoom', current?.title || '', { elementId: 'lightbox:zoom_in' });
                return nz;
              });
            }}
            className="rounded-full border border-white/15 p-2 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="بزرگ‌نمایی"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 p-2 text-ivory transition hover:border-gold hover:bg-gold hover:text-charcoal"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main viewport — centered image; clicking anywhere outside image closes lightbox */}
      <div
        onClick={onClose}
        className="relative flex flex-1 cursor-zoom-out items-center justify-center overflow-auto p-4 sm:p-8"
      >
        <div className="flex min-h-full w-full items-center justify-center">
          <img
            src={current.src}
            alt={current.title}
            onClick={(e) => {
              e.stopPropagation();
              if (zoom > 1) setZoom(1);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setZoom((z) => (z > 1 ? 1 : 2));
            }}
            className="mx-auto my-auto max-h-[78vh] max-w-[92vw] cursor-default rounded-md object-contain origin-center shadow-2xl transition-transform duration-200"
            style={{
              transform: `scale(${zoom})`,
              filter: current.filterCss,
            }}
          />
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="fixed right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-charcoal/85 p-2.5 text-ivory transition hover:border-gold hover:text-gold sm:right-6 sm:p-3"
              aria-label="تصویر قبلی"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="fixed left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-charcoal/85 p-2.5 text-ivory transition hover:border-gold hover:text-gold sm:left-6 sm:p-3"
              aria-label="تصویر بعدی"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 px-4 py-3 sm:px-6"
        >
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                setZoom(1);
                setIndex(i);
              }}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded border-2 transition ${
                i === index ? 'border-gold opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              <img
                src={img.src}
                alt={img.title}
                className="h-full w-full object-cover"
                style={{ filter: img.filterCss }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
