import React, { useState, useRef } from 'react';
import { RotateCcw, Check, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';

interface StudioConfiguratorProps {
  onAddConfiguredToBag: (item: CartItem) => void;
}

type ConfigModel = 'chronometer' | 'watch';
type FinishKey = 'obsidian' | 'titanium' | 'cobalt' | 'bronze';
type DialKey = 'baton' | 'numeral' | 'chrono';
type BaseKey = 'travertine' | 'steel' | 'calfskin';

const MODEL_OPTIONS: { id: ConfigModel; label: string; basePrice: number; code: string }[] = [
  { id: 'chronometer', label: 'Monolith Desk Chronometer', basePrice: 440, code: 'DC' },
  { id: 'watch', label: 'Octagon Wrist Timepiece', basePrice: 860, code: 'WT' },
];

const FINISH_OPTIONS: {
  id: FinishKey;
  label: string;
  hex: string;
  caseColor: string;
  bezelHighlight: string;
  delta: number;
  code: string;
}[] = [
  {
    id: 'obsidian',
    label: 'Anodized Obsidian',
    hex: '#191B20',
    caseColor: '#1E2026',
    bezelHighlight: '#3A3F4B',
    delta: 0,
    code: 'OBS',
  },
  {
    id: 'titanium',
    label: 'Brushed Titanium',
    hex: '#9297A0',
    caseColor: '#8B9099',
    bezelHighlight: '#C5C9D0',
    delta: 40,
    code: 'TIT',
  },
  {
    id: 'cobalt',
    label: 'Studio Cobalt',
    hex: '#1D4ED8',
    caseColor: '#1E3A8A',
    bezelHighlight: '#3B82F6',
    delta: 55,
    code: 'COB',
  },
  {
    id: 'bronze',
    label: 'Architectural Bronze',
    hex: '#8C6D46',
    caseColor: '#785C3A',
    bezelHighlight: '#B08F63',
    delta: 75,
    code: 'BRZ',
  },
];

const DIAL_OPTIONS: { id: DialKey; label: string; delta: number; code: string }[] = [
  { id: 'baton', label: 'Minimal Baton', delta: 0, code: 'BAT' },
  { id: 'numeral', label: 'Bauhaus Numeral', delta: 25, code: 'NUM' },
  { id: 'chrono', label: 'Subdial Register', delta: 65, code: 'CHR' },
];

const BASE_OPTIONS: { id: BaseKey; label: string; hex: string; delta: number; code: string }[] = [
  { id: 'travertine', label: 'Raw Travertine Plinth', hex: '#D4CFC4', delta: 35, code: 'TRV' },
  { id: 'steel', label: 'Milled Alloy Stand', hex: '#7D828A', delta: 0, code: 'STL' },
  { id: 'calfskin', label: 'Slate Calfskin Wrap', hex: '#3E424A', delta: 20, code: 'CLF' },
];

export const StudioConfigurator: React.FC<StudioConfiguratorProps> = ({
  onAddConfiguredToBag,
}) => {
  const [model, setModel] = useState<ConfigModel>('chronometer');
  const [finish, setFinish] = useState<FinishKey>('obsidian');
  const [dial, setDial] = useState<DialKey>('baton');
  const [base, setBase] = useState<BaseKey>('travertine');
  const [engraving, setEngraving] = useState('PAKISTAN 26');
  const [tilt, setTilt] = useState({ x: -6, y: 12 });
  const [isDragging, setIsDragging] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; tiltX: number; tiltY: number } | null>(
    null
  );

  const selectedModel = MODEL_OPTIONS.find((m) => m.id === model)!;
  const selectedFinish = FINISH_OPTIONS.find((f) => f.id === finish)!;
  const selectedDial = DIAL_OPTIONS.find((d) => d.id === dial)!;
  const selectedBase = BASE_OPTIONS.find((b) => b.id === base)!;

  const cleanEngraving = engraving.trim().slice(0, 14).toUpperCase();
  const engravingFee = cleanEngraving.length > 0 ? 30 : 0;
  const totalPrice =
    selectedModel.basePrice +
    selectedFinish.delta +
    selectedDial.delta +
    selectedBase.delta +
    engravingFee;

  const generatedSku = `MR-${selectedModel.code}-${selectedFinish.code}-${selectedDial.code}-${selectedBase.code}`;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tiltX: tilt.x,
      tiltY: tilt.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setTilt({
      x: Math.max(-22, Math.min(22, dragStartRef.current.tiltX - dy * 0.16)),
      y: Math.max(-32, Math.min(32, dragStartRef.current.tiltY + dx * 0.22)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleAddConfigured = () => {
    const item: CartItem = {
      cartItemId: `custom-${generatedSku}-${cleanEngraving || 'PLAIN'}`,
      productId: `custom-${model}`,
      name: `${selectedModel.label} (Custom)`,
      category: 'Studio Configurator',
      unitPrice: totalPrice,
      quantity: 1,
      variantName: `${selectedFinish.label} · ${selectedDial.label}`,
      variantHex: selectedFinish.hex,
      customSpecs: {
        model: selectedModel.label,
        finish: selectedFinish.label,
        dial: selectedDial.label,
        base: selectedBase.label,
        engraving: cleanEngraving || undefined,
        sku: generatedSku,
      },
    };
    onAddConfiguredToBag(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="configurator" className="border-b border-white/10 bg-[#111214] text-[#F5F5F3]">
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#9CA3AF] uppercase">
              Interactive Studio Configurator
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#F5F5F3] [text-wrap:balance] md:text-4xl">
              Tailor alloy, dial geometry, and plinth.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A7B3]">
            Drag the object viewport to inspect bevel reflections and finishes in real time before commissioning your numbered build.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Interactive 3D-Perspective Preview Canvas */}
          <div className="lg:col-span-7">
            <div className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-white/12 bg-[#181A1F] p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="font-[family-name:var(--font-mono)] text-xs text-[#A1A7B3] tabular-nums">
                  SKU {generatedSku}
                </div>
                <button
                  type="button"
                  onClick={() => setTilt({ x: -6, y: 12 })}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#D1D5DB] transition-colors hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Angle</span>
                </button>
              </div>

              {/* Draggable Perspective Stage */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                role="application"
                aria-label="Interactive 3D perspective object preview. Drag to rotate."
                className={`relative my-4 flex aspect-[4/3] w-full select-none items-center justify-center rounded-sm bg-[radial-gradient(circle_at_50%_40%,#262932_0%,#131519_72%)] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div
                  style={{
                    transform: `perspective(950px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                    transition: isDragging
                      ? 'none'
                      : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 360 320"
                    className="h-[260px] w-[300px] sm:h-[310px] sm:w-[350px]"
                  >
                    <defs>
                      <linearGradient id="caseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={selectedFinish.bezelHighlight} />
                        <stop offset="55%" stopColor={selectedFinish.caseColor} />
                        <stop offset="100%" stopColor="#0D0E12" />
                      </linearGradient>
                      <radialGradient id="dialGrad" cx="45%" cy="35%" r="70%">
                        <stop offset="0%" stopColor="#262930" />
                        <stop offset="100%" stopColor="#101115" />
                      </radialGradient>
                    </defs>

                    {/* Base / Plinth / Strap Rendering */}
                    {model === 'chronometer' ? (
                      <>
                        <rect
                          x="70"
                          y="238"
                          width="220"
                          height="28"
                          rx="2"
                          fill={selectedBase.hex}
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="1"
                        />
                        <rect
                          x="88"
                          y="266"
                          width="184"
                          height="6"
                          fill="#090A0D"
                          opacity="0.65"
                        />
                      </>
                    ) : (
                      <>
                        {/* Wristwatch Straps */}
                        <rect
                          x="136"
                          y="22"
                          width="88"
                          height="68"
                          rx="4"
                          fill={selectedBase.hex}
                          stroke="rgba(255,255,255,0.14)"
                        />
                        <rect
                          x="136"
                          y="226"
                          width="88"
                          height="72"
                          rx="4"
                          fill={selectedBase.hex}
                          stroke="rgba(255,255,255,0.14)"
                        />
                        {/* Strap stitching detail */}
                        <line
                          x1="146"
                          y1="30"
                          x2="146"
                          y2="82"
                          stroke="rgba(255,255,255,0.18)"
                          strokeDasharray="3 4"
                        />
                        <line
                          x1="214"
                          y1="30"
                          x2="214"
                          y2="82"
                          stroke="rgba(255,255,255,0.18)"
                          strokeDasharray="3 4"
                        />
                      </>
                    )}

                    {/* Main Milled Housing */}
                    {model === 'chronometer' ? (
                      <polygon
                        points="92,58 268,58 286,76 286,222 268,240 92,240 74,222 74,76"
                        fill="url(#caseGrad)"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1.2"
                      />
                    ) : (
                      <>
                        {/* Crown */}
                        <rect
                          x="266"
                          y="148"
                          width="14"
                          height="24"
                          rx="2"
                          fill={selectedFinish.bezelHighlight}
                        />
                        {/* Octagonal Wrist Case */}
                        <polygon
                          points="118,68 242,68 268,94 268,224 242,250 118,250 92,224 92,94"
                          fill="url(#caseGrad)"
                          stroke="rgba(255,255,255,0.25)"
                          strokeWidth="1.4"
                        />
                      </>
                    )}

                    {/* Dial Aperture */}
                    <circle
                      cx="180"
                      cy={model === 'chronometer' ? 149 : 159}
                      r={model === 'chronometer' ? 72 : 66}
                      fill="url(#dialGrad)"
                      stroke={selectedFinish.bezelHighlight}
                      strokeWidth="2.5"
                    />

                    {/* Dial Indices */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const cy = model === 'chronometer' ? 149 : 159;
                      const rOuter = model === 'chronometer' ? 63 : 58;
                      const angle = (i * 30 - 90) * (Math.PI / 180);
                      const x1 = 180 + Math.cos(angle) * (rOuter - 8);
                      const y1 = cy + Math.sin(angle) * (rOuter - 8);
                      const x2 = 180 + Math.cos(angle) * rOuter;
                      const y2 = cy + Math.sin(angle) * rOuter;
                      const tx = 180 + Math.cos(angle) * (rOuter - 15);
                      const ty = cy + Math.sin(angle) * (rOuter - 15) + 3.5;

                      return (
                        <g key={i}>
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={i % 3 === 0 ? '#F5F5F3' : '#7C828D'}
                            strokeWidth={i % 3 === 0 ? '2' : '1.2'}
                          />
                          {dial === 'numeral' && i % 3 === 0 && (
                            <text
                              x={tx}
                              y={ty}
                              textAnchor="middle"
                              fill="#E5E7EB"
                              fontSize="10"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {i === 0 ? '12' : i}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Subdial Register Option */}
                    {dial === 'chrono' && (
                      <g>
                        <circle
                          cx="180"
                          cy={model === 'chronometer' ? 182 : 189}
                          r="17"
                          fill="#14161B"
                          stroke="#525866"
                          strokeWidth="1"
                        />
                        <line
                          x1="180"
                          y1={model === 'chronometer' ? 182 : 189}
                          x2="188"
                          y2={model === 'chronometer' ? 173 : 180}
                          stroke="#3B82F6"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}

                    {/* Brand & Live Case Engraving */}
                    <text
                      x="180"
                      y={model === 'chronometer' ? 123 : 134}
                      textAnchor="middle"
                      fill="#9CA3AF"
                      fontSize="7.5"
                      letterSpacing="2"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      MR PAKISTAN
                    </text>

                    {cleanEngraving && (
                      <text
                        x="180"
                        y={model === 'chronometer' ? 256 : 212}
                        textAnchor="middle"
                        fill={model === 'chronometer' ? '#111214' : '#9CA3AF'}
                        opacity={model === 'chronometer' ? 0.65 : 0.85}
                        fontSize="8.5"
                        letterSpacing="1.6"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {cleanEngraving}
                      </text>
                    )}

                    {/* Watch / Clock Hands */}
                    {(() => {
                      const cy = model === 'chronometer' ? 149 : 159;
                      return (
                        <g>
                          {/* Hour hand */}
                          <line
                            x1="180"
                            y1={cy}
                            x2="152"
                            y2={cy - 22}
                            stroke="#F5F5F3"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          {/* Minute hand */}
                          <line
                            x1="180"
                            y1={cy}
                            x2="218"
                            y2={cy - 30}
                            stroke="#F5F5F3"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                          {/* Cobalt sweep second hand */}
                          <line
                            x1="180"
                            y1={cy + 12}
                            x2="162"
                            y2={cy - 48}
                            stroke="#3B82F6"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                          />
                          <circle cx="180" cy={cy} r="3.5" fill="#F5F5F3" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>

                <div className="pointer-events-none absolute bottom-3 left-4 font-[family-name:var(--font-mono)] text-[11px] text-[#9CA3AF]">
                  Drag to tilt · Yaw {Math.round(tilt.y)}° / Pitch {Math.round(tilt.x)}°
                </div>
              </div>

              {/* Angle Slider Fallback for Keyboard / Touch */}
              <div className="flex items-center gap-4 pt-2">
                <label
                  htmlFor="yaw-slider"
                  className="text-xs font-medium text-[#A1A7B3] whitespace-nowrap"
                >
                  Inspect Angle
                </label>
                <input
                  id="yaw-slider"
                  type="range"
                  min={-30}
                  max={30}
                  value={Math.round(tilt.y)}
                  onChange={(e) => setTilt((prev) => ({ ...prev, y: Number(e.target.value) }))}
                  className="h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                />
              </div>
            </div>
          </div>

          {/* Configuration Controls */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-6">
              {/* 1. Model Selector */}
              <div>
                <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">
                  01. Base Instrument
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {MODEL_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setModel(opt.id)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                        model === opt.id
                          ? 'border-[#3B82F6] bg-[#1D4ED8]/15 text-white'
                          : 'border-white/12 bg-white/[0.02] text-[#C4C8D0] hover:border-white/30'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{opt.label}</span>
                      <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF] tabular-nums">
                        Base €{opt.basePrice}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Case Finish */}
              <div>
                <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">
                  02. Alloy Finish — <span className="text-white">{selectedFinish.label}</span>
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {FINISH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFinish(opt.id)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                        finish === opt.id
                          ? 'border-[#3B82F6] bg-[#1D4ED8]/15 text-white'
                          : 'border-white/12 bg-white/[0.02] text-[#C4C8D0] hover:border-white/30'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                        style={{ backgroundColor: opt.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Dial Layout */}
              <div>
                <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">
                  03. Dial Architecture
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DIAL_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDial(opt.id)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                        dial === opt.id
                          ? 'border-[#3B82F6] bg-[#1D4ED8]/15 text-white'
                          : 'border-white/12 bg-white/[0.02] text-[#C4C8D0] hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                      {opt.delta > 0 ? ` (+€${opt.delta})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Plinth / Strap */}
              <div>
                <p className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase">
                  04. {model === 'chronometer' ? 'Desk Plinth' : 'Strap Material'}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {BASE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBase(opt.id)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                        base === opt.id
                          ? 'border-[#3B82F6] bg-[#1D4ED8]/15 text-white'
                          : 'border-white/12 bg-white/[0.02] text-[#C4C8D0] hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Custom Engraving */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="engraving-input"
                    className="text-xs font-medium tracking-wider text-[#9CA3AF] uppercase"
                  >
                    05. Laser Engraving (Optional +€30)
                  </label>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF] tabular-nums">
                    {cleanEngraving.length}/14
                  </span>
                </div>
                <input
                  id="engraving-input"
                  type="text"
                  maxLength={14}
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder="Enter initials or date"
                  className="mt-2 w-full rounded-sm border border-white/15 bg-[#181A1F] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-white placeholder-[#6B7280] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {/* Live Price & Commission CTA */}
            <div className="border-t border-white/12 pt-6">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="block text-xs text-[#9CA3AF]">Configured Total</span>
                  <span className="font-[family-name:var(--font-mono)] text-2xl font-medium text-white tabular-nums">
                    €{totalPrice.toFixed(2)}
                  </span>
                </div>
                <span className="text-xs text-[#9CA3AF]">Ships in 5–7 business days</span>
              </div>

              <button
                type="button"
                onClick={handleAddConfigured}
                className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F5F3] text-[#111214] hover:bg-[#3B82F6] hover:text-white'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added Custom Build to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Add Custom Piece to Bag</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
