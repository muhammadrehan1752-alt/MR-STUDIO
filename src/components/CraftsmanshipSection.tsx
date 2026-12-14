import React, { useState } from 'react';
import { WORKSHOP_IMAGE } from '../data/products';

export const CraftsmanshipSection: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="atelier" className="border-b border-[#111214]/10 bg-[#F5F5F3]">
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Workshop Documentary Photography */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#E5E5E1] lg:h-full lg:aspect-auto lg:min-h-[420px]">
              {!imgFailed ? (
                <img
                  src={WORKSHOP_IMAGE}
                  alt="Pakistani industrial design workbench with machined aluminum prototypes, calipers, and architectural sketches"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#E4E4DF] p-8">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066]">
                    GULBERG WORKSHOP — LAHORE, PAKISTAN
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Studio Story & Quantitative Proof */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#5C6066] uppercase">
                Made in Pakistan · Zero Visual Noise
              </p>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#111214] [text-wrap:balance]">
                Engineered to age with architectural permanence.
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-[#4A4D52]">
                Every MR Studio piece is designed and machined in Pakistan from solid 6061-T6 aluminum billet or dressed Margalla limestone. Rather than masking components behind plastic shells, we expose chamfered toolpaths, anodized finishes, and serviceable mechanical fasteners.
              </p>

              {/* Attributable Client / Collector Proof */}
              <blockquote className="mt-8 border-t border-[#111214]/10 pt-6">
                <p className="text-sm leading-relaxed text-[#111214]">
                  “Switching our studio workstations to the Cantilever 02 Lamp and Monolith Chronometer replaced cluttered desk plastic with calibrated, tactile hardware that still looks machined yesterday after 18 months of daily drafting.”
                </p>
                <footer className="mt-3 text-xs text-[#5C6066]">
                  <span className="font-semibold text-[#111214]">Tariq Mahmood</span>
                  <span aria-hidden="true"> · </span>
                  <span>Principal Architect, Mahmood & Associates (Lahore)</span>
                </footer>
              </blockquote>
            </div>

            {/* Adjacent Studio Metrics */}
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#111214]/10 pt-6">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#111214] tabular-nums">
                  14
                </p>
                <p className="mt-1 text-xs text-[#5C6066]">Pakistani Machinists & Horologists</p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#111214] tabular-nums">
                  48h
                </p>
                <p className="mt-1 text-xs text-[#5C6066]">Acoustic & Movement QC</p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#111214] tabular-nums">
                  100%
                </p>
                <p className="mt-1 text-xs text-[#5C6066]">Recyclable Milled Alloy</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
