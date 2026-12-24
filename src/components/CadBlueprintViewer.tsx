import React, { useState, useRef } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  Layers,
  Grid3X3,
  Ruler,
  Lightbulb,
  Sofa,
  Download,
} from 'lucide-react';
import { CadDrawing } from '../types/studio';

interface CadBlueprintProps {
  drawing: CadDrawing;
  areaSqm: number;
  projectTitle: string;
}

const CadSvgSheet: React.FC<{
  variant: CadDrawing['variant'];
  showDimensions: boolean;
  showFurniture: boolean;
  showLighting: boolean;
  showGrid: boolean;
  areaSqm: number;
  sheetCode: string;
}> = ({ variant, showDimensions, showFurniture, showLighting, showGrid, areaSqm, sheetCode }) => {
  const isElevation = variant === 'elevation';
  const showFurn = showFurniture || variant === 'furniture';
  const showLight = showLighting || variant === 'lighting' || variant === 'ceiling';
  const showDims = showDimensions || variant === 'dimensioned' || variant === 'proposed' || variant === 'existing';

  return (
    <svg
      viewBox="0 0 1200 720"
      className="w-full h-full select-none"
      style={{ background: '#111316' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="cadGridMinor" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(197,161,107,0.06)" strokeWidth="0.6" />
        </pattern>
        <pattern id="cadGridMajor" width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="url(#cadGridMinor)" />
          <path d="M 120 0 L 0 0 0 120" fill="none" stroke="rgba(197,161,107,0.14)" strokeWidth="1" />
        </pattern>
        <pattern id="wallHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(243,240,233,0.45)" strokeWidth="1.2" />
        </pattern>
        <pattern id="existingHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(165,163,157,0.35)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Background drafting grid */}
      {showGrid && <rect width="1200" height="720" fill="url(#cadGridMajor)" />}

      {/* Sheet frame & border */}
      <rect x="24" y="24" width="1152" height="672" fill="none" stroke="#C5A16B" strokeWidth="1.2" opacity="0.65" />
      <rect x="30" y="30" width="1140" height="660" fill="none" stroke="rgba(243,240,233,0.22)" strokeWidth="0.8" />

      {/* Title block bottom-left (CAD engineering standard) */}
      <g transform="translate(46, 616)">
        <rect width="320" height="62" fill="#17191C" stroke="#C5A16B" strokeWidth="0.9" opacity="0.95" />
        <line x1="0" y1="30" x2="320" y2="30" stroke="rgba(197,161,107,0.45)" strokeWidth="0.8" />
        <line x1="210" y1="0" x2="210" y2="62" stroke="rgba(197,161,107,0.45)" strokeWidth="0.8" />
        <text x="16" y="20" fill="#C5A16B" fontSize="11" fontFamily="monospace" letterSpacing="1.5">
          MAHDIS JALILIAN STUDIO
        </text>
        <text x="224" y="20" fill="#F3F0E9" fontSize="11" fontFamily="monospace">
          {sheetCode}
        </text>
        <text x="16" y="50" fill="#A5A39D" fontSize="10" fontFamily="monospace">
          AREA: {areaSqm} m²  |  CAD DWG
        </text>
        <text x="224" y="50" fill="#C5A16B" fontSize="10" fontFamily="monospace">
          1:50 / METRIC
        </text>
      </g>

      {/* North arrow */}
      {!isElevation && (
        <g transform="translate(1110, 88)">
          <circle r="22" fill="none" stroke="rgba(197,161,107,0.5)" strokeWidth="1" />
          <polygon points="0,-16 6,6 0,2 -6,6" fill="#C5A16B" />
          <line x1="0" y1="2" x2="0" y2="18" stroke="#F3F0E9" strokeWidth="1" opacity="0.5" />
          <text x="0" y="-27" textAnchor="middle" fill="#C5A16B" fontSize="10" fontFamily="monospace">
            N
          </text>
        </g>
      )}

      {isElevation ? (
        /* SECTION & ELEVATION VIEW */
        <g transform="translate(130, 120)">
          {/* Datum level lines */}
          {[0, 150, 320, 410].map((y, idx) => (
            <g key={y}>
              <line x1="-60" y1={y} x2="940" y2={y} stroke="rgba(197,161,107,0.28)" strokeDasharray="6 6" strokeWidth="0.9" />
              <circle cx="-48" cy={y} r="6" fill="none" stroke="#C5A16B" strokeWidth="1" />
              <text x="-35" y={y + 4} fill="#C5A16B" fontSize="11" fontFamily="monospace">
                {idx === 0 ? '+3.60' : idx === 1 ? '+2.10' : idx === 2 ? '±0.00' : '-0.40'}
              </text>
            </g>
          ))}
          {/* Outer section shell */}
          <rect x="40" y="0" width="840" height="320" fill="none" stroke="#F3F0E9" strokeWidth="2.4" />
          <rect x="40" y="320" width="840" height="34" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.6" />
          <rect x="40" y="-24" width="840" height="24" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.4" />
          {/* Ceiling drop & cove lighting */}
          <path d="M 60 0 L 60 32 L 760 32 L 760 0" fill="none" stroke="#C5A16B" strokeWidth="1.4" />
          <line x1="80" y1="32" x2="740" y2="32" stroke="#C5A16B" strokeWidth="2" strokeDasharray="2 6" />
          {/* Slatted wood wall elevation */}
          {Array.from({ length: 24 }).map((_, i) => (
            <line
              key={i}
              x1={80 + i * 10}
              y1="32"
              x2={80 + i * 10}
              y2="320"
              stroke="rgba(197,161,107,0.48)"
              strokeWidth="1.2"
            />
          ))}
          {/* Stone slab fireplace */}
          <rect x="360" y="62" width="180" height="258" fill="#1C1F24" stroke="#F3F0E9" strokeWidth="1.6" />
          <rect x="385" y="122" width="130" height="74" fill="none" stroke="#C5A16B" strokeWidth="1.2" />
          <rect x="378" y="254" width="144" height="22" fill="none" stroke="#C5A16B" strokeWidth="1" />
          {/* Panoramic curtain wall glazing */}
          <rect x="610" y="32" width="240" height="288" fill="rgba(197,161,107,0.04)" stroke="#F3F0E9" strokeWidth="1.4" />
          {[670, 730, 790].map((mx) => (
            <line key={mx} x1={mx} y1="32" x2={mx} y2="320" stroke="#F3F0E9" strokeWidth="1" opacity="0.7" />
          ))}
          {/* Pendant ring fixture */}
          <line x1="210" y1="32" x2="210" y2="112" stroke="#C5A16B" strokeWidth="0.9" />
          <ellipse cx="210" cy="116" rx="56" ry="8" fill="none" stroke="#C5A16B" strokeWidth="1.5" />
          <ellipse cx="235" cy="128" rx="40" ry="6" fill="none" stroke="#F3F0E9" strokeWidth="1.1" />
          {/* Sofa elevation silhouette */}
          <rect x="110" y="256" width="210" height="64" rx="4" fill="#1B1E23" stroke="#F3F0E9" strokeWidth="1.2" />
          <rect x="110" y="236" width="190" height="24" rx="4" fill="none" stroke="#F3F0E9" strokeWidth="1" />
          <rect x="148" y="286" width="120" height="34" fill="#17191C" stroke="#C5A16B" strokeWidth="1" />
          {/* Dimension line */}
          <line x1="40" y1="395" x2="880" y2="395" stroke="#C5A16B" strokeWidth="1" />
          <line x1="40" y1="385" x2="40" y2="405" stroke="#C5A16B" strokeWidth="1" />
          <line x1="360" y1="385" x2="360" y2="405" stroke="#C5A16B" strokeWidth="1" />
          <line x1="610" y1="385" x2="610" y2="405" stroke="#C5A16B" strokeWidth="1" />
          <line x1="880" y1="385" x2="880" y2="405" stroke="#C5A16B" strokeWidth="1" />
          <text x="200" y="388" textAnchor="middle" fill="#F3F0E9" fontSize="11" fontFamily="monospace">
            4.20 m
          </text>
          <text x="485" y="388" textAnchor="middle" fill="#F3F0E9" fontSize="11" fontFamily="monospace">
            3.10 m
          </text>
          <text x="745" y="388" textAnchor="middle" fill="#F3F0E9" fontSize="11" fontFamily="monospace">
            4.80 m
          </text>
        </g>
      ) : (
        /* ARCHITECTURAL FLOOR PLAN (ALL OTHER 6 VARIANTS) */
        <g transform="translate(160, 88)">
          {/* Structural grid bubbles */}
          {['A', 'B', 'C', 'D'].map((label, i) => {
            const x = i * 280;
            return (
              <g key={label}>
                <line x1={x} y1="-34" x2={x} y2="490" stroke="rgba(165,163,157,0.18)" strokeDasharray="10 6" strokeWidth="0.9" />
                <circle cx={x} cy="-46" r="12" fill="#17191C" stroke="#C5A16B" strokeWidth="1" />
                <text x={x} y="-42" textAnchor="middle" fill="#C5A16B" fontSize="11" fontFamily="monospace">
                  {label}
                </text>
              </g>
            );
          })}
          {['01', '02', '03'].map((label, i) => {
            const y = i * 225;
            return (
              <g key={label}>
                <line x1="-42" y1={y} x2="880" y2={y} stroke="rgba(165,163,157,0.18)" strokeDasharray="10 6" strokeWidth="0.9" />
                <circle cx="-54" cy={y} r="12" fill="#17191C" stroke="#C5A16B" strokeWidth="1" />
                <text x="-54" y={y + 4} textAnchor="middle" fill="#C5A16B" fontSize="10" fontFamily="monospace">
                  {label}
                </text>
              </g>
            );
          })}

          {/* Exterior double-line walls with hatch */}
          <path
            d="M 0 0 L 840 0 L 840 450 L 0 450 Z M 18 18 L 18 432 L 822 432 L 822 18 Z"
            fillRule="evenodd"
            fill={variant === 'existing' ? 'url(#existingHatch)' : 'url(#wallHatch)'}
            stroke="#F3F0E9"
            strokeWidth="1.6"
          />

          {/* Panoramic glass windows on south wall */}
          <rect x="60" y="0" width="380" height="18" fill="#111316" stroke="#C5A16B" strokeWidth="1.2" />
          <line x1="60" y1="7" x2="440" y2="7" stroke="#C5A16B" strokeWidth="1" />
          <line x1="60" y1="11" x2="440" y2="11" stroke="#C5A16B" strokeWidth="1" />

          <rect x="520" y="0" width="240" height="18" fill="#111316" stroke="#C5A16B" strokeWidth="1.2" />
          <line x1="520" y1="9" x2="760" y2="9" stroke="#C5A16B" strokeWidth="1" />

          {/* Interior partition walls */}
          <rect x="490" y="18" width="14" height="225" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.2" />
          <rect x="260" y="290" width="14" height="142" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.2" />
          <rect x="490" y="290" width="332" height="14" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.2" />
          <rect x="640" y="304" width="14" height="128" fill="url(#wallHatch)" stroke="#F3F0E9" strokeWidth="1.2" />

          {/* Door swing arcs */}
          <g stroke="#C5A16B" strokeWidth="1" fill="none" opacity="0.85">
            <line x1="490" y1="243" x2="440" y2="243" strokeWidth="1.5" />
            <path d="M 440 243 A 50 50 0 0 0 490 293" strokeDasharray="3 2" />
            <line x1="560" y1="290" x2="560" y2="240" strokeWidth="1.5" />
            <path d="M 560 240 A 50 50 0 0 1 610 290" strokeDasharray="3 2" />
            <line x1="260" y1="432" x2="260" y2="380" strokeWidth="1.5" />
            <path d="M 260 380 A 52 52 0 0 0 208 432" strokeDasharray="3 2" />
          </g>

          {/* Ceiling plan dashed coffers & linear slots */}
          {variant === 'ceiling' && (
            <g stroke="#C5A16B" fill="none" opacity="0.9">
              <rect x="48" y="48" width="412" height="215" strokeWidth="1.2" strokeDasharray="8 4" />
              <rect x="64" y="64" width="380" height="183" strokeWidth="0.9" />
              <line x1="64" y1="156" x2="444" y2="156" strokeWidth="2.4" opacity="0.7" />
              <rect x="526" y="48" width="270" height="212" strokeWidth="1.2" strokeDasharray="8 4" />
              <rect x="48" y="318" width="188" height="90" strokeWidth="1.1" strokeDasharray="6 4" />
            </g>
          )}

          {/* Furniture layout layer */}
          {showFurn && (
            <g stroke="rgba(243,240,233,0.75)" strokeWidth="1.1" fill="rgba(197,161,107,0.045)">
              {/* Living room rug */}
              <rect x="86" y="62" width="260" height="162" fill="none" strokeDasharray="4 4" stroke="rgba(197,161,107,0.35)" />
              {/* L-shaped modular sofa */}
              <path d="M 102 74 L 312 74 L 312 128 L 156 128 L 156 208 L 102 208 Z" />
              {/* Twin round coffee tables */}
              <circle cx="222" cy="176" r="24" stroke="#C5A16B" />
              <circle cx="262" cy="188" r="16" stroke="#C5A16B" />
              {/* Media wall & fireplace */}
              <rect x="378" y="66" width="96" height="156" fill="#17191C" />
              <line x1="398" y1="90" x2="398" y2="198" stroke="#C5A16B" strokeWidth="2" />
              {/* Dining table & 6 chairs */}
              <rect x="320" y="330" width="136" height="72" rx="6" />
              {[342, 388, 434].map((cx) => (
                <React.Fragment key={cx}>
                  <rect x={cx - 11} y="314" width="22" height="12" rx="3" />
                  <rect x={cx - 11} y="406" width="22" height="12" rx="3" />
                </React.Fragment>
              ))}
              {/* Kitchen island */}
              <rect x="64" y="330" width="166" height="44" fill="#17191C" stroke="#C5A16B" />
              {[86, 128, 170].map((sx) => (
                <circle key={sx} cx={sx} cy="388" r="10" />
              ))}
              {/* Master bedroom bed & nightstands */}
              <rect x="596" y="42" width="132" height="150" rx="4" />
              <rect x="608" y="52" width="50" height="28" rx="2" />
              <rect x="666" y="52" width="50" height="28" rx="2" />
              <rect x="556" y="46" width="32" height="32" />
              <rect x="736" y="46" width="32" height="32" />
              {/* Wardrobe */}
              <rect x="526" y="210" width="240" height="26" fill="url(#wallHatch)" opacity="0.45" />
              {/* Bath & vanity */}
              <rect x="676" y="328" width="124" height="82" rx="6" />
              <ellipse cx="738" cy="369" rx="46" ry="26" stroke="rgba(197,161,107,0.5)" />
            </g>
          )}

          {/* Lighting layer */}
          {showLight && (
            <g>
              {/* Halo pendant in living room */}
              <circle cx="226" cy="172" r="32" fill="rgba(197,161,107,0.08)" stroke="#C5A16B" strokeWidth="1.2" />
              <circle cx="226" cy="172" r="6" fill="#C5A16B" />
              {/* Recessed downlights grid */}
              {[
                [100, 90], [340, 90], [100, 220], [340, 220], [420, 145],
                [560, 80], [760, 80], [560, 190], [760, 190],
                [140, 352], [388, 366], [560, 366], [738, 369],
              ].map(([lx, ly], idx) => (
                <g key={idx}>
                  <circle cx={lx} cy={ly} r="10" fill="rgba(197,161,107,0.12)" stroke="#C5A16B" strokeWidth="1" />
                  <line x1={lx - 7} y1={ly - 7} x2={lx + 7} y2={ly + 7} stroke="#C5A16B" strokeWidth="0.9" />
                  <line x1={lx + 7} y1={ly - 7} x2={lx - 7} y2={ly + 7} stroke="#C5A16B" strokeWidth="0.9" />
                </g>
              ))}
              {/* Dashed switch wiring arcs */}
              <path
                d="M 100 90 Q 160 120 226 172 T 340 90"
                fill="none"
                stroke="#D8BC8E"
                strokeDasharray="4 4"
                strokeWidth="0.9"
                opacity="0.7"
              />
            </g>
          )}

          {/* Room labels (clean engineering code tags) */}
          <g fill="rgba(243,240,233,0.75)" fontFamily="monospace" fontSize="11" textAnchor="middle">
            <text x="255" y="255">LIVING ROOM  ·  48.5 m²</text>
            <text x="662" y="135" fill="#C5A16B">MASTER SUITE  ·  34.2 m²</text>
            <text x="148" y="416">KITCHEN</text>
            <text x="388" y="370">DINING</text>
            <text x="738" y="422">SPA BATH</text>
          </g>

          {/* Dimension chains */}
          {showDims && (
            <g stroke="#C5A16B" strokeWidth="0.9" fill="#F3F0E9" fontFamily="monospace" fontSize="11">
              {/* Top horizontal chain */}
              <line x1="0" y1="-22" x2="840" y2="-22" />
              <line x1="0" y1="-28" x2="0" y2="-16" />
              <line x1="490" y1="-28" x2="490" y2="-16" />
              <line x1="840" y1="-28" x2="840" y2="-16" />
              <text x="245" y="-27" textAnchor="middle" stroke="none">8.40 m</text>
              <text x="665" y="-27" textAnchor="middle" stroke="none">5.60 m</text>
              {/* Overall total */}
              <line x1="0" y1="478" x2="840" y2="478" />
              <line x1="0" y1="470" x2="0" y2="486" />
              <line x1="840" y1="470" x2="840" y2="486" />
              <text x="420" y="495" textAnchor="middle" stroke="none" fill="#C5A16B">
                14.00 m OVERALL
              </text>
              {/* Right vertical chain */}
              <line x1="868" y1="0" x2="868" y2="450" />
              <line x1="862" y1="0" x2="874" y2="0" />
              <line x1="862" y1="290" x2="874" y2="290" />
              <line x1="862" y1="450" x2="874" y2="450" />
              <text
                x="886"
                y="148"
                stroke="none"
                transform="rotate(90 886 148)"
                textAnchor="middle"
              >
                6.20 m
              </text>
              <text
                x="886"
                y="372"
                stroke="none"
                transform="rotate(90 886 372)"
                textAnchor="middle"
              >
                3.80 m
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

export const CadBlueprintViewer: React.FC<CadBlueprintProps> = ({
  drawing,
  areaSqm,
  projectTitle,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showFurniture, setShowFurniture] = useState(
    drawing.variant === 'furniture' || drawing.variant === 'proposed' || drawing.variant === 'existing'
  );
  const [showLighting, setShowLighting] = useState(
    drawing.variant === 'lighting' || drawing.variant === 'ceiling'
  );

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => Math.min(3.5, Math.max(0.8, Number((z + delta).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const viewerContent = (isFs: boolean) => (
    <div className={`flex flex-col ${isFs ? 'h-full' : ''}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-border bg-[#141619] px-4 py-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded bg-gold/15 px-2.5 py-1 font-mono text-[11px] text-gold">
            {drawing.sheetCode}
          </span>
          <div>
            <div className="font-semibold text-ivory">{drawing.title}</div>
            <div className="text-[11px] text-concrete">
              مقیاس {drawing.scale} · {drawing.type}
            </div>
          </div>
        </div>

        {/* Layer toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
              showGrid
                ? 'border-gold/60 bg-gold/15 text-gold'
                : 'border-charcoal-border text-concrete hover:text-ivory'
            }`}
            title="شبکه شطرنجی"
          >
            <Grid3X3 className="h-3 w-3" /> شبکه
          </button>
          <button
            onClick={() => setShowDimensions((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
              showDimensions
                ? 'border-gold/60 bg-gold/15 text-gold'
                : 'border-charcoal-border text-concrete hover:text-ivory'
            }`}
            title="اندازه‌گذاری"
          >
            <Ruler className="h-3 w-3" /> ابعاد
          </button>
          {drawing.variant !== 'elevation' && (
            <>
              <button
                onClick={() => setShowFurniture((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
                  showFurniture
                    ? 'border-gold/60 bg-gold/15 text-gold'
                    : 'border-charcoal-border text-concrete hover:text-ivory'
                }`}
              >
                <Sofa className="h-3 w-3" /> مبلمان
              </button>
              <button
                onClick={() => setShowLighting((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
                  showLighting
                    ? 'border-gold/60 bg-gold/15 text-gold'
                    : 'border-charcoal-border text-concrete hover:text-ivory'
                }`}
              >
                <Lightbulb className="h-3 w-3" /> نورپردازی
              </button>
            </>
          )}
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
            className="rounded-md border border-charcoal-border p-1.5 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="کوچک‌نمایی"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-[11px] text-concrete tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.25).toFixed(2))))}
            className="rounded-md border border-charcoal-border p-1.5 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="بزرگ‌نمایی"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={resetView}
            className="rounded-md border border-charcoal-border p-1.5 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label="بازنشانی نما"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setFullscreen((v) => !v)}
            className="rounded-md border border-charcoal-border p-1.5 text-ivory/80 transition hover:border-gold hover:text-gold"
            aria-label={isFs ? 'بستن تمام‌صفحه' : 'نمایش تمام‌صفحه'}
          >
            {isFs ? <X className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Interactive Canvas */}
      <div
        className={`relative overflow-hidden bg-[#111316] ${
          isFs ? 'flex-1' : 'aspect-[16/9.6]'
        } ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          className="h-full w-full transition-transform duration-150 ease-out"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <CadSvgSheet
            variant={drawing.variant}
            showDimensions={showDimensions}
            showFurniture={showFurniture}
            showLighting={showLighting}
            showGrid={showGrid}
            areaSqm={areaSqm}
            sheetCode={drawing.sheetCode}
          />
        </div>

        {/* Hint pill */}
        <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-charcoal/85 px-3 py-1 text-[11px] text-concrete backdrop-blur-sm border border-charcoal-border">
          <Layers className="h-3 w-3 text-gold" />
          برای زوم از دکمه‌ها یا اسکرول استفاده کنید · لایه‌ها قابل فعال‌سازی هستند
        </div>
      </div>

      {/* Description footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal-border bg-[#141619] px-4 py-3 text-xs text-concrete">
        <p className="max-w-2xl leading-relaxed">{drawing.description}</p>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-gold/90">
          <Download className="h-3.5 w-3.5" />
          خروجی نمونه شیت اجرایی ({projectTitle})
        </span>
      </div>
    </div>
  );

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-charcoal-border bg-charcoal-deep shadow-editorial">
        {viewerContent(false)}
      </div>

      {fullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm">
          <div className="h-[92vh] w-full max-w-7xl overflow-hidden rounded-lg border border-gold/40 bg-charcoal-deep">
            {viewerContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
