import React, { useState } from 'react';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';

interface HeroProps {
  onExploreCollection: () => void;
  onOpenConfigurator: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreCollection, onOpenConfigurator }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="border-b border-[#111214]/10 bg-[#F5F5F3]">
      <div className="mx-auto max-w-[1280px] px-6 pt-10 pb-12 lg:px-10 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Pitch */}
          <div className="flex flex-col justify-between lg:col-span-5 py-2">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#5C6066] uppercase">
                Made in Pakistan · Edition 2026
              </p>
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-[clamp(2.35rem,4vw,3.65rem)] leading-[1.05] font-bold tracking-[-0.035em] text-[#111214] [text-wrap:balance]">
                Precision objects for quiet spaces.
              </h1>
              <p className="mt-6 max-w-[46ch] text-base leading-[1.65] text-[#4A4D52]">
                Small-batch timepieces, architectural luminaires, and acoustic hardware machined in Pakistan from solid aluminum and dressed stone.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm bg-[#111214] px-6 py-3.5 text-sm font-semibold text-[#F5F5F3] transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenConfigurator}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#111214]/20 bg-transparent px-5 py-3.5 text-sm font-semibold text-[#111214] transition-colors duration-150 hover:border-[#111214] hover:bg-[#EAEAE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Configure Custom Piece</span>
              </button>
            </div>
          </div>

          {/* Right Studio Campaign Photography */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#E5E5E1] lg:h-full lg:aspect-auto lg:min-h-[440px]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="MR Studio architectural desk clock, brushed steel lamp, and cobalt speaker on limestone plinth"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#E4E4DF] p-8 text-center">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066]">
                    MR STUDIO ARCHIVE
                  </span>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#111214]">
                    Architectural Objects Collection
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent p-5">
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-wide text-[#F5F5F3]">
                  Featured Plinth — Monolith 01 · Cantilever 02 · Cylinder Cobalt
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Metrics Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#111214]/10 pt-8 md:grid-cols-4">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066] uppercase">
              Machining Tolerance
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#111214] tabular-nums">
              ±0.02 mm CNC
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066] uppercase">
              Small-Batch Runs
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#111214] tabular-nums">
              250 Numbered Units
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066] uppercase">
              Free Express Dispatch
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#111214] tabular-nums">
              Orders Over €350
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066] uppercase">
              Studio Guarantee
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#111214] tabular-nums">
              2-Year Warranty
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
