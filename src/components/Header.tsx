import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenOrders: () => void;
}

export const Header: React.FC<HeaderProps> = ({ bagCount, onOpenBag, onOpenOrders }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#111214]/10 bg-[#F5F5F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.03em] text-[#111214] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          MR Studio
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4A4D52]"
        >
          <a
            href="#collection"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111214] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            Collection
          </a>
          <a
            href="#configurator"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111214] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            Configurator
          </a>
          <a
            href="#atelier"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111214] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            Workshop
          </a>
          <button
            type="button"
            onClick={onOpenOrders}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111214] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            Orders
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#111214] px-4 py-2 text-xs font-semibold tracking-wide text-[#F5F5F3] transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-[family-name:var(--font-mono)] tabular-nums">
              ({bagCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
