export type ProductCategory = 'Timepieces' | 'Lighting' | 'Audio' | 'Desk Objects';

export interface ProductVariant {
  id: string;
  name: string;
  hex: string;
  priceDelta?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  availability: 'In Stock' | 'Made to Order' | 'Limited Run';
  shortSummary: string;
  description: string;
  image?: string;
  illustrationKey?: 'desk-tray' | 'pendant-bar';
  variants: ProductVariant[];
  specs: ProductSpec[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  variantName: string;
  variantHex: string;
  image?: string;
  illustrationKey?: 'desk-tray' | 'pendant-bar';
  customSpecs?: {
    model: string;
    finish: string;
    dial: string;
    base: string;
    engraving?: string;
    sku: string;
  };
}

export type PaymentMethod = 'card' | 'cod';

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: 'Confirmed — Preparing Shipment';
  paymentMethod: PaymentMethod;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}
