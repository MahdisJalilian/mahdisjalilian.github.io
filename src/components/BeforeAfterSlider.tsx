import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  beforeFilter?: string;
  afterFilter?: string;
  aspectClass?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel,
  afterLabel,
  beforeFilter,
  afterFilter,
  aspectClass = 'aspect-[16/9]',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, raw)));
  };

  return (
    <div
      ref={containerRef}
      dir="ltr"
      className={`group relative ${aspectClass} w-full overflow-hidden rounded-lg border border-charcoal-border bg-charcoal-deep select-none touch-none shadow-editorial`}
      onPointerDown={(e) => {
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging) updateFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      {/* After image (right side / base) */}
      <img
        src={afterImage}
        alt={afterLabel}
        className="h-full w-full object-cover pointer-events-none"
        style={{ filter: afterFilter }}
        draggable={false}
      />

      {/* Before image (left side / clipped) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="h-full w-full object-cover"
          style={{ filter: beforeFilter }}
          draggable={false}
        />
      </div>

      {/* Labels */}
      <div
        dir="rtl"
        className="pointer-events-none absolute top-4 left-4 rounded-full border border-gold/40 bg-charcoal/85 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-md"
      >
        {beforeLabel}
      </div>
      <div
        dir="rtl"
        className="pointer-events-none absolute top-4 right-4 rounded-full border border-ivory/25 bg-charcoal/85 px-3.5 py-1.5 text-xs font-medium text-gold backdrop-blur-md"
      >
        {afterLabel}
      </div>

      {/* Divider line & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-[2px] bg-gold shadow-[0_0_20px_rgba(197,161,107,0.8)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-charcoal/95 text-gold shadow-goldGlow transition-transform duration-150 group-hover:scale-110">
          <MoveHorizontal className="h-5 w-5" />
        </div>
      </div>

      {/* Bottom instruction */}
      <div
        dir="rtl"
        className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-charcoal/80 px-3.5 py-1 text-[11px] text-concrete backdrop-blur-sm border border-white/10"
      >
        اسلایدر را به چپ یا راست بکشید
      </div>
    </div>
  );
};
