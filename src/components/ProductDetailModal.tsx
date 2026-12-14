import React, { useState, useEffect } from 'react';
import { X, Check, ShoppingBag } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { ObjectIllustration } from './ObjectIllustration';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToBag,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]);
      setImgFailed(false);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product || !selectedVariant) return null;

  const finalPrice = product.price + (selectedVariant.priceDelta ?? 0);

  const handleAdd = () => {
    onAddToBag(product, selectedVariant);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[90vh] w-full max-w-[960px] grid-cols-1 overflow-y-auto rounded-sm bg-[#F5F5F3] shadow-2xl md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm bg-[#F5F5F3]/90 text-[#111214] transition-colors hover:bg-[#111214] hover:text-white focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Media Column */}
        <div className="bg-[#EAEAE6] md:col-span-6">
          <div className="aspect-[4/3] h-full w-full">
            {product.image && !imgFailed ? (
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : product.illustrationKey ? (
              <ObjectIllustration
                type={product.illustrationKey}
                accentHex={selectedVariant.hex}
              />
            ) : null}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-wider text-[#5C6066] uppercase">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-[family-name:var(--font-mono)]">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#111214]">{product.availability}</span>
            </div>

            <h2
              id="pdp-title"
              className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#111214]"
            >
              {product.name}
            </h2>

            <p className="mt-2 font-[family-name:var(--font-mono)] text-xl font-medium text-[#111214] tabular-nums">
              €{finalPrice.toFixed(2)}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#4A4D52]">
              {product.description}
            </p>

            {/* Variant Selection */}
            <div className="mt-6">
              <p className="text-xs font-medium tracking-wider text-[#5C6066] uppercase">
                Finish — <span className="text-[#111214]">{selectedVariant.name}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                      selectedVariant.id === variant.id
                        ? 'border-[#111214] bg-[#111214] text-white'
                        : 'border-[#111214]/15 bg-white text-[#111214] hover:border-[#111214]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: variant.hex }}
                      aria-hidden="true"
                    />
                    <span>{variant.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Technical Specifications Table */}
            <div className="mt-6 border-t border-[#111214]/10 pt-4">
              <p className="text-xs font-medium tracking-wider text-[#5C6066] uppercase">
                Technical Specifications
              </p>
              <dl className="mt-2.5 divide-y divide-[#111214]/8 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between py-2">
                    <dt className="text-[#5C6066]">{spec.label}</dt>
                    <dd className="font-[family-name:var(--font-mono)] font-medium text-[#111214] tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-6 border-t border-[#111214]/10 pt-5">
            <button
              type="button"
              onClick={handleAdd}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                added
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#111214] text-[#F5F5F3] hover:bg-[#1D4ED8]'
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Bag — €{finalPrice.toFixed(2)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
