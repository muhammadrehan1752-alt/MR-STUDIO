import React, { useState, useEffect } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  LogIn,
  LogOut,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { CartItem, OrderRecord, PaymentMethod } from '../types';
import { ObjectIllustration } from './ObjectIllustration';

export interface CheckoutSubmission {
  paymentMethod: PaymentMethod;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  promoCode?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  initialTab: 'bag' | 'orders';
  onClose: () => void;
  items: CartItem[];
  orders: OrderRecord[];
  ordersLoading: boolean;
  ordersError: string | null;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onPlaceOrder: (payload: CheckoutSubmission) => Promise<OrderRecord>;
}

const FREE_SHIPPING_THRESHOLD = 350;
const SHIPPING_FEE = 24;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  initialTab,
  onClose,
  items,
  orders,
  ordersLoading,
  ordersError,
  user,
  onSignIn,
  onSignOut,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [activeTab, setActiveTab] = useState<'bag' | 'orders'>(initialTab);
  const [view, setView] = useState<'list' | 'checkout' | 'confirmation'>('list');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Checkout state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    if (initialTab === 'bag') {
      setView('list');
    }
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!email && user.email) setEmail(user.email);
      setAuthError('');
    }
  }, [user, customerName, email]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount =
    appliedPromo === 'MR10' || appliedPromo === 'ASHLAR10' || appliedPromo === 'ATELIER10'
      ? Math.round(subtotal * 0.1 * 100) / 100
      : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping =
    items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = discountedSubtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const progressPct = Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoCode.trim().toUpperCase();
    if (cleaned === 'MR10' || cleaned === 'ASHLAR10' || cleaned === 'ATELIER10') {
      setAppliedPromo(cleaned);
      setPromoError('');
    } else {
      setPromoError('Invalid code. Try MR10 for 10% off.');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await onSignIn();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in was cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError('Please sign in with Google before completing your order.');
      return;
    }
    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Please complete all required shipping and contact fields.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const savedOrder = await onPlaceOrder({
        paymentMethod,
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        promoCode: appliedPromo ?? undefined,
      });
      setLatestOrder(savedOrder);
      setAppliedPromo(null);
      setPromoCode('');
      setView('confirmation');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Orders"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[480px] flex-col bg-[#F5F5F3] text-[#111214] shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#111214]/10 px-6 py-4">
          <div className="flex items-center gap-1 rounded-sm bg-[#E8E8E3] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('bag');
                setView('list');
              }}
              className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'bag'
                  ? 'bg-white text-[#111214] shadow-xs'
                  : 'text-[#5C6066] hover:text-[#111214]'
              }`}
            >
              Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'orders'
                  ? 'bg-white text-[#111214] shadow-xs'
                  : 'text-[#5C6066] hover:text-[#111214]'
              }`}
            >
              Orders ({orders.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm text-[#111214] transition-colors hover:bg-[#E5E5E0] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Account Strip */}
        <div className="flex items-center justify-between border-b border-[#111214]/8 bg-white px-6 py-2.5 text-xs">
          {user ? (
            <>
              <span className="truncate text-[#4A4D52]">
                Signed in as <strong className="text-[#111214]">{user.email}</strong>
              </span>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#5C6066] hover:text-[#111214] whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <span className="text-[#5C6066]">Sign in to sync orders with your account</span>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{authBusy ? 'Signing in...' : 'Sign in'}</span>
              </button>
            </>
          )}
        </div>
        {authError && (
          <div className="border-b border-red-200 bg-red-50 px-6 py-2 text-xs text-red-700">
            {authError}
          </div>
        )}

        {/* Tab 1: Shopping Bag & Checkout */}
        {activeTab === 'bag' && (
          <>
            {view === 'list' && (
              <>
                <div className="border-b border-[#111214]/10 bg-[#ECECE8] px-6 py-3">
                  <div className="flex items-center justify-between text-xs text-[#4A4D52]">
                    <span>
                      {remainingForFreeShipping === 0 && items.length > 0
                        ? 'Complimentary express dispatch unlocked'
                        : `Add €${remainingForFreeShipping.toFixed(2)} for complimentary dispatch`}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] tabular-nums">
                      €{FREE_SHIPPING_THRESHOLD}
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#D6D6D0]">
                    <div
                      className="h-full bg-[#111214] transition-[width] duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                      <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#111214]">
                        Your bag is empty
                      </p>
                      <p className="mt-2 max-w-[30ch] text-sm text-[#5C6066]">
                        Explore the Pakistan collection or configure a custom timepiece to begin.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-6 cursor-pointer rounded-sm bg-[#111214] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                      >
                        Continue Browsing
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#111214]/10">
                      {items.map((item) => (
                        <li key={item.cartItemId} className="flex gap-4 py-4">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-sm bg-[#E7E7E2]">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : item.illustrationKey ? (
                              <ObjectIllustration
                                type={item.illustrationKey}
                                accentHex={item.variantHex}
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center bg-[#181A1F] p-2 text-center">
                                <span
                                  className="h-4 w-4 rounded-full border border-white/30"
                                  style={{ backgroundColor: item.variantHex }}
                                />
                                <span className="mt-1 font-[family-name:var(--font-mono)] text-[9px] text-[#D1D5DB]">
                                  CUSTOM
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#111214]">
                                  {item.name}
                                </h3>
                                <span className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#111214] tabular-nums">
                                  €{(item.unitPrice * item.quantity).toFixed(2)}
                                </span>
                              </div>

                              <p className="mt-0.5 text-xs text-[#5C6066]">{item.variantName}</p>
                              {item.customSpecs && (
                                <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#4A4D52]">
                                  {item.customSpecs.base}
                                  {item.customSpecs.engraving
                                    ? ` · "${item.customSpecs.engraving}"`
                                    : ''}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-sm border border-[#111214]/15 bg-white">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity of ${item.name}`}
                                  onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#111214] hover:bg-[#F0F0EC]"
                                >
                                  <Minus className="h-3 w-3" aria-hidden="true" />
                                </button>
                                <span className="w-8 text-center font-[family-name:var(--font-mono)] text-xs tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase quantity of ${item.name}`}
                                  onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#111214] hover:bg-[#F0F0EC]"
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.cartItemId)}
                                aria-label={`Remove ${item.name}`}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#5C6066] transition-colors hover:text-[#B91C1C]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="border-t border-[#111214]/10 bg-white px-6 py-5">
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Promo code (e.g. MR10)"
                        aria-label="Promo code"
                        className="flex-1 rounded-sm border border-[#111214]/15 bg-[#F5F5F3] px-3 py-2 text-xs text-[#111214] placeholder-[#70747B] focus:border-[#111214] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-sm border border-[#111214]/20 px-4 py-2 text-xs font-semibold text-[#111214] transition-colors hover:bg-[#111214] hover:text-white whitespace-nowrap shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && <p className="mt-1.5 text-xs text-[#B91C1C]">{promoError}</p>}
                    {appliedPromo && (
                      <p className="mt-1.5 text-xs text-emerald-700">
                        Code {appliedPromo} applied (−€{discount.toFixed(2)})
                      </p>
                    )}

                    <div className="mt-4 space-y-1.5 border-t border-[#111214]/8 pt-4 text-sm">
                      <div className="flex justify-between text-[#5C6066]">
                        <span>Subtotal</span>
                        <span className="font-[family-name:var(--font-mono)] tabular-nums">
                          €{subtotal.toFixed(2)}
                        </span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Studio Discount</span>
                          <span className="font-[family-name:var(--font-mono)] tabular-nums">
                            −€{discount.toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#5C6066]">
                        <span>Express Shipping</span>
                        <span className="font-[family-name:var(--font-mono)] tabular-nums">
                          {shipping === 0 ? 'Complimentary' : `€${shipping.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 text-base font-semibold text-[#111214]">
                        <span>Total</span>
                        <span className="font-[family-name:var(--font-mono)] tabular-nums">
                          €{total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setView('checkout')}
                      className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#111214] px-6 py-3.5 text-sm font-semibold text-[#F5F5F3] transition-colors hover:bg-[#1D4ED8]"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}

            {view === 'checkout' && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#111214]">
                      Dispatch & Payment
                    </h2>
                    <button
                      type="button"
                      onClick={() => setView('list')}
                      className="cursor-pointer text-xs font-medium text-[#5C6066] underline underline-offset-4 hover:text-[#111214]"
                    >
                      Back to Bag
                    </button>
                  </div>

                  {!user && (
                    <div className="border border-[#1D4ED8]/30 bg-white p-4">
                      <p className="text-xs font-semibold text-[#111214]">
                        Account Verification Required
                      </p>
                      <p className="mt-1 text-xs text-[#5C6066]">
                        Sign in with Google to save your order receipt and enable tracking.
                      </p>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void handleGoogleSignIn()}
                        className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#111214] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
                      >
                        <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
                      </button>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#5C6066] uppercase">
                      Payment Method
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`cursor-pointer rounded-sm border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                          paymentMethod === 'card'
                            ? 'border-[#111214] bg-[#111214] text-white'
                            : 'border-[#111214]/15 bg-white text-[#111214]'
                        }`}
                      >
                        Card / Instant Pay
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`cursor-pointer rounded-sm border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                          paymentMethod === 'cod'
                            ? 'border-[#111214] bg-[#111214] text-white'
                            : 'border-[#111214]/15 bg-white text-[#111214]'
                        }`}
                      >
                        Cash on Delivery (COD)
                      </button>
                    </div>
                    {paymentMethod === 'cod' && (
                      <p className="mt-2 text-xs text-[#4A4D52]">
                        Pay €{total.toFixed(2)} upon courier arrival. Courier calls phone number prior to delivery.
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label htmlFor="chk-name" className="block text-xs font-medium text-[#4A4D52]">
                        Full Name
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Tariq Mahmood"
                        className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="chk-email" className="block text-xs font-medium text-[#4A4D52]">
                          Email
                        </label>
                        <input
                          id="chk-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tariq@studio.pk"
                          className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-phone" className="block text-xs font-medium text-[#4A4D52]">
                          Phone Number
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+92 300 8451290"
                          className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="chk-address" className="block text-xs font-medium text-[#4A4D52]">
                        Street Address
                      </label>
                      <input
                        id="chk-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="42 Main Boulevard, Gulberg III"
                        className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="chk-city" className="block text-xs font-medium text-[#4A4D52]">
                          City
                        </label>
                        <input
                          id="chk-city"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Lahore"
                          className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-postal" className="block text-xs font-medium text-[#4A4D52]">
                          Postal Code
                        </label>
                        <input
                          id="chk-postal"
                          type="text"
                          required
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="54660"
                          className="mt-1 w-full rounded-sm border border-[#111214]/15 bg-white px-3 py-2.5 text-sm focus:border-[#111214] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {formError && <p className="text-xs text-[#B91C1C]">{formError}</p>}
                </div>

                <div className="mt-6 border-t border-[#111214]/10 pt-5">
                  <div className="mb-4 flex items-center justify-between text-sm font-semibold">
                    <span>Total Payable</span>
                    <span className="font-[family-name:var(--font-mono)] text-lg tabular-nums">
                      €{total.toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !user}
                    className="w-full cursor-pointer rounded-sm bg-[#111214] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? 'Recording Order...'
                      : paymentMethod === 'cod'
                        ? `Confirm COD Order — €${total.toFixed(2)}`
                        : `Complete Order — €${total.toFixed(2)}`}
                  </button>
                </div>
              </form>
            )}

            {view === 'confirmation' && latestOrder && (
              <div className="flex-1 overflow-y-auto px-6 py-8">
                <div className="border border-[#111214]/12 bg-white p-6">
                  <div className="flex items-center gap-2.5 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span className="text-xs font-semibold tracking-wider uppercase">
                      {latestOrder.status}
                    </span>
                  </div>
                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#111214]">
                    Order #{latestOrder.orderNumber} Confirmed
                  </h2>
                  <p className="mt-1 text-sm text-[#5C6066]">
                    Confirmation logged on {latestOrder.createdAt} for {latestOrder.customerName}.
                  </p>

                  <dl className="mt-5 divide-y divide-[#111214]/8 border-y border-[#111214]/10 text-xs">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5C6066]">Payment</dt>
                      <dd className="font-medium text-[#111214]">
                        {latestOrder.paymentMethod === 'cod'
                          ? 'Cash on Delivery (COD)'
                          : 'Card Payment'}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5C6066]">Dispatch Address</dt>
                      <dd className="text-right font-medium text-[#111214]">
                        {latestOrder.address}, {latestOrder.city} {latestOrder.postalCode}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-[#5C6066]">Total</dt>
                      <dd className="font-[family-name:var(--font-mono)] font-semibold text-[#111214] tabular-nums">
                        €{latestOrder.total.toFixed(2)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 space-y-2">
                    <p className="text-xs font-medium tracking-wider text-[#5C6066] uppercase">
                      Items Reserved
                    </p>
                    {latestOrder.items.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="flex justify-between text-xs text-[#111214]"
                      >
                        <span>
                          {item.quantity}× {item.name} ({item.variantName})
                        </span>
                        <span className="font-[family-name:var(--font-mono)] tabular-nums">
                          €{(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setView('list');
                    onClose();
                  }}
                  className="mt-6 w-full cursor-pointer rounded-sm bg-[#111214] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Return to Storefront
                </button>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Order History */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {!user ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <PackageCheck className="h-8 w-8 text-[#70747B]" aria-hidden="true" />
                <p className="mt-3 font-[family-name:var(--font-display)] text-base font-semibold text-[#111214]">
                  Sign in to view your orders
                </p>
                <p className="mt-1 max-w-[30ch] text-sm text-[#5C6066]">
                  Order confirmations and dispatch receipts are saved to your account.
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleGoogleSignIn()}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#111214] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
                </button>
              </div>
            ) : ordersLoading ? (
              <div className="py-12 text-center text-sm text-[#5C6066]">
                Loading order archive...
              </div>
            ) : ordersError ? (
              <div className="border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                {ordersError}
              </div>
            ) : orders.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <PackageCheck className="h-8 w-8 text-[#70747B]" aria-hidden="true" />
                <p className="mt-3 font-[family-name:var(--font-display)] text-base font-semibold text-[#111214]">
                  No orders placed yet
                </p>
                <p className="mt-1 max-w-[30ch] text-sm text-[#5C6066]">
                  Completed orders and receipts appear here automatically for tracking.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="border border-[#111214]/12 bg-white p-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#111214]/8 pb-2.5">
                      <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#111214]">
                        Order #{order.orderNumber}
                      </span>
                      <span className="text-xs text-[#5C6066]">{order.createdAt}</span>
                    </div>
                    <p className="mt-2.5 text-xs font-medium text-emerald-700">{order.status}</p>
                    <p className="mt-1 text-xs text-[#5C6066]">
                      {order.customerName} · {order.city} ({order.paymentMethod.toUpperCase()})
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#111214]/8 pt-2.5 text-xs">
                      <span className="text-[#5C6066]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </span>
                      <span className="font-[family-name:var(--font-mono)] font-semibold text-[#111214] tabular-nums">
                        €{order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
