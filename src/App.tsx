/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { PRODUCTS } from './data/products';
import { CartItem, OrderRecord, Product, ProductCategory, ProductVariant } from './types';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { StudioConfigurator } from './components/StudioConfigurator';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, type CheckoutSubmission } from './components/CartDrawer';

const CATEGORIES: ('All Objects' | ProductCategory)[] = [
  'All Objects',
  'Timepieces',
  'Lighting',
  'Audio',
  'Desk Objects',
];

const CART_STORAGE_KEY = 'mr_studio_bag_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'All Objects' | ProductCategory>(
    'All Objects'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartTab, setCartTab] = useState<'bag' | 'orders'>('bag');

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  // Load products from Node.js / Express + PostgreSQL API
  useEffect(() => {
    let active = true;
    fetch('/api/products')
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Failed to load catalog from server.');
        }
        return res.json() as Promise<{ products: Product[] }>;
      })
      .then((data) => {
        if (active && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
          setCatalogError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setCatalogError(
            err instanceof Error ? err.message : 'Unable to refresh catalog right now.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchUserOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await authFetch('/api/orders');
      const data = (await res.json()) as { orders?: OrderRecord[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch orders.');
      }
      setOrders(data.orders ?? []);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Track Firebase Auth session
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        void fetchUserOrders();
      } else {
        setOrders([]);
        setOrdersError(null);
      }
    });
    return () => unsubscribe();
  }, [fetchUserOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All Objects' || p.category === selectedCategory;
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.shortSummary.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleAddProductToBag = (product: Product, variant: ProductVariant) => {
    const unitPrice = product.price + (variant.priceDelta ?? 0);
    const cartItemId = `${product.id}-${variant.id}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          category: product.category,
          unitPrice,
          quantity: 1,
          variantName: variant.name,
          variantHex: variant.hex,
          image: product.image,
          illustrationKey: product.illustrationKey,
        },
      ];
    });
  };

  const handleQuickAdd = (product: Product) => {
    handleAddProductToBag(product, product.variants[0]);
  };

  const handleAddConfiguredToBag = (customItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === customItem.cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === customItem.cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, customItem];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = async (payload: CheckoutSubmission): Promise<OrderRecord> => {
    const res = await authFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          variantName: item.variantName,
          variantHex: item.variantHex,
          customSpecs: item.customSpecs,
        })),
      }),
    });

    const data = (await res.json()) as { order?: OrderRecord; error?: string };
    if (!res.ok || !data.order) {
      throw new Error(data.error || 'Unable to save order.');
    }

    setOrders((prev) => [data.order!, ...prev]);
    setCartItems([]);
    return data.order;
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#111214]">
      <Header
        bagCount={totalBagCount}
        onOpenBag={() => {
          setCartTab('bag');
          setCartOpen(true);
        }}
        onOpenOrders={() => {
          setCartTab('orders');
          setCartOpen(true);
        }}
      />

      <main>
        <Hero
          onExploreCollection={() => scrollToSection('collection')}
          onOpenConfigurator={() => scrollToSection('configurator')}
        />

        {/* Featured Product Catalog */}
        <section id="collection" className="border-b border-[#111214]/10 bg-[#F5F5F3]">
          <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
            <div className="flex flex-col justify-between gap-6 border-b border-[#111214]/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#5C6066] uppercase">
                  Curated Catalog
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#111214]">
                  Architectural Objects
                </h2>
              </div>

              {/* Search and Sort Controls */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A6E75]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search objects..."
                    aria-label="Search catalog objects"
                    className="w-full rounded-sm border border-[#111214]/15 bg-white py-2 pr-8 pl-9 text-sm text-[#111214] placeholder-[#70747B] focus:border-[#111214] focus:outline-none sm:w-56"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#5C6066] hover:text-[#111214]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  className="cursor-pointer rounded-sm border border-[#111214]/15 bg-white px-3 py-2 text-sm text-[#111214] focus:border-[#111214] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {catalogError && (
              <div className="mt-4 border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                {catalogError}
              </div>
            )}

            {/* Interactive Category Filter Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter objects by category"
                className="flex flex-wrap items-center gap-1.5 rounded-sm bg-[#E8E8E3] p-1"
              >
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                      selectedCategory === category
                        ? 'bg-white text-[#111214] shadow-xs'
                        : 'text-[#5C6066] hover:text-[#111214]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <span className="font-[family-name:var(--font-mono)] text-xs text-[#5C6066] tabular-nums">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'object' : 'objects'}
              </span>
            </div>

            {/* 3-Column Uniform Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-10 border border-[#111214]/10 bg-white px-6 py-14 text-center">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#111214]">
                  No objects match “{searchQuery}”
                </p>
                <p className="mt-2 text-sm text-[#5C6066]">
                  Try clearing your search term or switching back to All Objects.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All Objects');
                  }}
                  className="mt-5 cursor-pointer rounded-sm bg-[#111214] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={(p) => setActiveProduct(p)}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <StudioConfigurator onAddConfiguredToBag={handleAddConfiguredToBag} />

        <CraftsmanshipSection />
      </main>

      <Footer
        onOpenOrders={() => {
          setCartTab('orders');
          setCartOpen(true);
        }}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddProductToBag}
      />

      <CartDrawer
        isOpen={cartOpen}
        initialTab={cartTab}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        orders={orders}
        ordersLoading={ordersLoading}
        ordersError={ordersError}
        user={user}
        onSignIn={async () => {
          await signInWithGoogle();
        }}
        onSignOut={async () => {
          await logOut();
        }}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
