import React from 'react';

interface FooterProps {
  onOpenOrders: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenOrders }) => {
  return (
    <footer className="bg-[#F5F5F3] text-[#4A4D52]">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10">
        <div className="flex flex-col justify-between gap-8 border-b border-[#111214]/10 pb-10 md:flex-row md:items-start">
          <div>
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-[-0.02em] text-[#111214]">
              MR Studio
            </span>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#5C6066]">
              42 Main Boulevard, Gulberg III, Lahore 54660, Pakistan. Small-batch architectural objects, timepieces, and studio hardware made in Pakistan.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-xs font-medium">
            <a href="#collection" className="hover:text-[#111214] hover:underline underline-offset-4">
              Collection
            </a>
            <a href="#configurator" className="hover:text-[#111214] hover:underline underline-offset-4">
              Configurator
            </a>
            <a href="#atelier" className="hover:text-[#111214] hover:underline underline-offset-4">
              Workshop
            </a>
            <button
              type="button"
              onClick={onOpenOrders}
              className="cursor-pointer hover:text-[#111214] hover:underline underline-offset-4"
            >
              Order Tracking
            </button>
            <a
              href="/MR_Studio_Project_Report.docx"
              download="MR_Studio_Project_Report.docx"
              className="hover:text-[#111214] hover:underline underline-offset-4"
            >
              Project Report (.docx)
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[#6A6E75] sm:flex-row sm:items-center">
          <p>© 2026 MR Studio Pakistan. All rights reserved.</p>
          <p>Complimentary Express Shipping over €350 · Card & Cash on Delivery Accepted</p>
        </div>
      </div>
    </footer>
  );
};
