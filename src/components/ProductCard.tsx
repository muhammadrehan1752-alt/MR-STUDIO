import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { Product } from '../types';
import { ObjectIllustration } from './ObjectIllustration';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, onQuickAdd }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${product.name}`}
      className="group flex cursor-pointer flex-col border border-[#111214]/10 bg-[#FFFFFF] transition-[transform,box-shadow,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#111214]/25 hover:shadow-[0_12px_28px_-12px_rgba(17,18,20,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
    >
      {/* Product Media Area (approx 68% visual anchor) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAEAE6]">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
          />
        ) : product.illustrationKey ? (
          <ObjectIllustration
            type={product.illustrationKey}
            accentHex={product.variants[0]?.hex}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#E7E7E2] p-6 text-center">
            <span className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066]">
              {product.sku}
            </span>
            <p className="mt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-[#111214]">
              {product.name}
            </p>
          </div>
        )}
      </div>

      {/* Product Metadata Area */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[12px] tracking-[0.06em] text-[#5C6066] uppercase">
            <span>{product.category}</span>
            <span className="font-medium text-[#111214]/75">{product.availability}</span>
          </div>

          <h3 className="mt-2 font-[family-name:var(--font-display)] text-[16px] leading-snug font-semibold text-[#111214]">
            {product.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#5C6066]">
            {product.shortSummary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#111214]/8 pt-4">
          <div className="flex items-center gap-2">
            <span className="font-[family-name:var(--font-mono)] text-[15px] font-medium text-[#111214] tabular-nums">
              €{product.price.toFixed(2)}
            </span>
            <span className="text-xs text-[#70747B] tabular-nums">
              · {product.variants.length} finishes
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              justAdded
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-[#F0F0EC] text-[#111214] hover:bg-[#111214] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quick Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
