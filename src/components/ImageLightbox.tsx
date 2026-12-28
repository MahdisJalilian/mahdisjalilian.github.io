import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight, ChevronLeft, ZoomIn, ZoomOut, AlertCircle } from 'lucide-react';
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
  const safeInitial = Math.max(0, Math.min(initialIndex, Math.max(0, images.length - 1)));
  const [index, setIndex] = useState(safeInitial);
  const [zoom, setZoom] = useState(1);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const current = images[index];

  // Immediately reveal already-cached images so they never stay at opacity-0
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
      setImgError(false);
    }
  }, [current?.src]);

  const selectIndex = useCallback(
    (nextIdx: number, trackDir?: 'prev' | 'next') => {
      setZoom(1);
      setImgLoaded(false);
      setImgError(false);
      setIndex(nextIdx);
      if (trackDir) {
        trackEvent('image_nav', images[nextIdx]?.title || '', {
          elementId: `lightbox:${trackDir}`,
        });
      }
    },
    [images]
  );

  const prev = useCallback(() => {
    if (images.length <= 1) return;
    selectIndex((index - 1 + images.length) % images.length, 'prev');
  }, [images.length, index, selectIndex]);

  const next = useCallback(() => {
    if (images.length <= 1) return;
    selectIndex((index + 1) % images.length, 'next');
  }, [images.length, index, selectIndex]);

  useEffect(() => {
    if (current?.title) trackEvent('lightbox_open', current.title);
  }, [current?.title]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') next();
      if (e.key === 'ArrowRight') prev();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose, prev, next]);

  if (!current || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex h-[100dvh] w-screen flex-col bg-black/95 select-none"
    >
      {/* Top bar — stays pinned cleanly inside mobile viewport */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#0d0e10]/90 px-3 py-3 sm:px-6 sm:py-3.5"
      >
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-ivory sm:text-sm">{current.title}</div>
          {current.subtitle && (
            <div className="truncate text-[10px] text-concrete sm:text-xs">{current.subtitle}</div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="ml-1 font-mono text-[11px] text-gold tabular-nums sm:ml-2 sm:text-xs">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/85 transition hover:border-gold hover:text-gold"
            aria-label="کوچک‌نمایی"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom((z) => {
                const nz = Math.min(3, Number((z + 0.5).toFixed(1)));
                if (nz > 1) {
                  trackEvent('image_zoom', current.title, { elementId: 'lightbox:zoom_in' });
                }
                return nz;
              });
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/85 transition hover:border-gold hover:text-gold"
            aria-label="بزرگ‌نمایی"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-ivory transition hover:border-gold hover:bg-gold hover:text-charcoal"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Centered image area — tapping ANY corner or space outside the image closes immediately */}
      <div
        onClick={onClose}
        className={`relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8 ${
          zoom > 1 ? 'overflow-auto' : 'overflow-hidden'
        }`}
      >
        {!imgLoaded && !imgError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          </div>
        )}

        {imgError ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-charcoal/90 px-6 py-5 text-center text-xs text-ivory/85"
          >
            <AlertCircle className="h-6 w-6 text-gold" />
            <span>تصویر در حال حاضر بارگذاری نشد.</span>
            <button
              type="button"
              onClick={onClose}
              className="mt-1 rounded-full bg-gold px-4 py-1.5 text-[11px] font-bold text-charcoal"
            >
              بستن
            </button>
          </div>
        ) : (
          <img
            ref={imgRef}
            key={current.src}
            src={current.src}
            alt={current.title}
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgLoaded(true);
              setImgError(true);
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (zoom > 1) setZoom(1);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setZoom((z) => {
                const nz = z > 1 ? 1 : 2;
                if (nz > 1) {
                  trackEvent('image_zoom', current.title, { elementId: 'lightbox:double_tap' });
                }
                return nz;
              });
            }}
            className={`block max-h-full max-w-full rounded-md object-contain shadow-2xl transition-[transform,opacity] duration-200 origin-center ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            } ${zoom > 1 ? 'cursor-zoom-out' : 'cursor-default'}`}
            style={{
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              filter: current.filterCss,
            }}
          />
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute right-2.5 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/75 text-ivory transition hover:border-gold hover:text-gold sm:right-5 sm:h-11 sm:w-11"
              aria-label="تصویر قبلی"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute left-2.5 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/75 text-ivory transition hover:border-gold hover:text-gold sm:left-5 sm:h-11 sm:w-11"
              aria-label="تصویر بعدی"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails bar */}
      {images.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#0d0e10]/90 px-3 py-2.5 sm:px-6 sm:py-3"
        >
          {images.map((img, i) => (
            <button
              key={`${img.src}-${i}`}
              type="button"
              onClick={() => selectIndex(i)}
              className={`h-12 w-16 shrink-0 overflow-hidden rounded border-2 transition sm:h-14 sm:w-20 ${
                i === index ? 'border-gold opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
              }`}
              aria-label={`تصویر ${i + 1}`}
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
    </div>,
    document.body
  );
};
