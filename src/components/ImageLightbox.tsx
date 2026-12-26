import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, ZoomIn, ZoomOut } from 'lucide-react';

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
    setIndex((i) => (i - 1 + images.length) % images.length);
  };
  const next = () => {
    setZoom(1);
    setIndex((i) => (i + 1) % images.length);
  };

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
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div>
          <div className="text-sm font-semibold text-ivory">{current.title}</div>
          {current.subtitle && <div className="text-xs text-concrete">{current.subtitle}</div>}
        </div>
        <div className="flex items-center gap-2">
          <span className="ml-3 font-mono text-xs text-gold tabular-nums">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
          <button
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            className="rounded-full border border-white/15 p-2 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="کوچک‌نمایی"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
            className="rounded-full border border-white/15 p-2 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="بزرگ‌نمایی"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            className="rounded-full border border-white/15 p-2 text-ivory transition hover:border-gold hover:bg-gold hover:text-charcoal"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main viewport */}
      <div className="relative flex flex-1 items-center justify-center overflow-auto p-6">
        <img
          src={current.src}
          alt={current.title}
          className="max-h-[78vh] w-auto rounded-md object-contain transition-transform duration-200"
          style={{
            transform: `scale(${zoom})`,
            filter: current.filterCss,
          }}
        />

        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-charcoal/80 p-3 text-ivory transition hover:border-gold hover:text-gold"
              aria-label="تصویر قبلی"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <button
              onClick={next}
              className="absolute left-6 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-charcoal/80 p-3 text-ivory transition hover:border-gold hover:text-gold"
              aria-label="تصویر بعدی"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 px-6 py-3">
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
