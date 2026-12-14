import { desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import { orderItems, orders, products, users } from './schema.ts';
import { PRODUCTS } from '../data/products.ts';
import type { CartItem, OrderRecord, PaymentMethod, Product, ProductCategory } from '../types.ts';

const VALID_PROMO_CODES = new Set(['MR10', 'ASHLAR10', 'ATELIER10']);

// Authoritative server-side configurator pricing (in EUR cents)
const CONFIGURATOR_BASE_CENTS: Record<string, number> = {
  'custom-chronometer': 44000,
  'custom-watch': 86000,
};

const CONFIGURATOR_FINISH_DELTA_CENTS: Record<string, number> = {
  'Anodized Obsidian': 0,
  'Brushed Titanium': 4000,
  'Studio Cobalt': 5500,
  'Architectural Bronze': 7500,
};

const CONFIGURATOR_DIAL_DELTA_CENTS: Record<string, number> = {
  'Minimal Baton': 0,
  'Bauhaus Numeral': 2500,
  'Subdial Register': 6500,
};

const CONFIGURATOR_BASE_DELTA_CENTS: Record<string, number> = {
  'Raw Travertine Plinth': 3500,
  'Milled Alloy Stand': 0,
  'Slate Calfskin Wrap': 2000,
};

const FREE_SHIPPING_THRESHOLD_CENTS = 35000;
const SHIPPING_FEE_CENTS = 2400;

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName: displayName ?? null })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName ?? null },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to verify user profile. Please try again later.', { cause: error });
  }
}

export async function ensureCatalogSeeded() {
  try {
    const existing = await db.select({ slug: products.slug }).from(products);
    if (existing.length >= PRODUCTS.length) return;

    const rows = PRODUCTS.map((p) => ({
      slug: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      priceCents: Math.round(p.price * 100),
      availability: p.availability,
      shortSummary: p.shortSummary,
      description: p.description,
      image: p.image ?? null,
      illustrationKey: p.illustrationKey ?? null,
      variantsJson: p.variants,
      specsJson: p.specs,
    }));

    await db.insert(products).values(rows).onConflictDoNothing({ target: products.slug });
  } catch (error) {
    console.error('Database catalog seed failed:', error);
    throw new Error('Unable to load product catalog. Please try again later.', { cause: error });
  }
}

export async function listProducts(): Promise<Product[]> {
  try {
    await ensureCatalogSeeded();
    const rows = await db.select().from(products).orderBy(products.id);
    return rows.map((row) => ({
      id: row.slug,
      sku: row.sku,
      name: row.name,
      category: row.category as ProductCategory,
      price: row.priceCents / 100,
      availability: row.availability as Product['availability'],
      shortSummary: row.shortSummary,
      description: row.description,
      image: row.image ?? undefined,
      illustrationKey: (row.illustrationKey as Product['illustrationKey']) ?? undefined,
      variants: row.variantsJson,
      specs: row.specsJson,
    }));
  } catch (error) {
    console.error('Database product query failed:', error);
    throw new Error('Unable to fetch products. Please try again later.', { cause: error });
  }
}

export async function getOrdersForFirebaseUid(uid: string): Promise<OrderRecord[]> {
  try {
    const orderRows = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        createdAt: orders.createdAt,
        status: orders.status,
        paymentMethod: orders.paymentMethod,
        customerName: orders.customerName,
        email: orders.email,
        phone: orders.phone,
        address: orders.address,
        city: orders.city,
        postalCode: orders.postalCode,
        subtotalCents: orders.subtotalCents,
        discountCents: orders.discountCents,
        shippingCents: orders.shippingCents,
        totalCents: orders.totalCents,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(orders.createdAt));

    if (orderRows.length === 0) return [];

    const orderIds = orderRows.map((o) => o.id);
    const itemRows = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<number, CartItem[]>();
    for (const row of itemRows) {
      const list = itemsByOrder.get(row.orderId) ?? [];
      list.push({
        cartItemId: `${row.productSlug}-${row.id}`,
        productId: row.productSlug,
        name: row.productName,
        category: row.category,
        unitPrice: row.unitPriceCents / 100,
        quantity: row.quantity,
        variantName: row.variantName,
        variantHex: row.variantHex,
        customSpecs: row.customSpecsJson
          ? {
              model: row.customSpecsJson.model ?? '',
              finish: row.customSpecsJson.finish ?? '',
              dial: row.customSpecsJson.dial ?? '',
              base: row.customSpecsJson.base ?? '',
              engraving: row.customSpecsJson.engraving,
              sku: row.customSpecsJson.sku ?? '',
            }
          : undefined,
      });
      itemsByOrder.set(row.orderId, list);
    }

    return orderRows.map((o) => ({
      orderNumber: o.orderNumber,
      createdAt: o.createdAt.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: o.status as OrderRecord['status'],
      paymentMethod: o.paymentMethod as PaymentMethod,
      customerName: o.customerName,
      email: o.email,
      phone: o.phone,
      address: o.address,
      city: o.city,
      postalCode: o.postalCode,
      items: itemsByOrder.get(o.id) ?? [],
      subtotal: o.subtotalCents / 100,
      discount: o.discountCents / 100,
      shipping: o.shippingCents / 100,
      total: o.totalCents / 100,
    }));
  } catch (error) {
    console.error('Database order query failed:', error);
    throw new Error('Unable to fetch orders. Please try again later.', { cause: error });
  }
}

export interface CreateOrderInput {
  uid: string;
  userEmail: string;
  paymentMethod: PaymentMethod;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  promoCode?: string;
  items: {
    productId: string;
    quantity: number;
    variantName: string;
    variantHex: string;
    customSpecs?: {
      model: string;
      finish: string;
      dial: string;
      base: string;
      engraving?: string;
      sku: string;
    };
  }[];
}

export async function createOrderInDb(input: CreateOrderInput): Promise<OrderRecord> {
  try {
    await ensureCatalogSeeded();
    const user = await getOrCreateUser(input.uid, input.userEmail, input.customerName);
    const catalogRows = await db.select().from(products);
    const catalogBySlug = new Map(catalogRows.map((p) => [p.slug, p]));

    const verifiedItems: {
      productSlug: string;
      productName: string;
      category: string;
      variantName: string;
      variantHex: string;
      unitPriceCents: number;
      quantity: number;
      customSpecsJson: Record<string, string> | null;
    }[] = [];

    let subtotalCents = 0;

    for (const item of input.items) {
      const qty = Math.floor(item.quantity);
      if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
        throw new Error('Invalid item quantity.');
      }

      if (item.productId in CONFIGURATOR_BASE_CENTS && item.customSpecs) {
        const baseCents = CONFIGURATOR_BASE_CENTS[item.productId];
        const finishDelta = CONFIGURATOR_FINISH_DELTA_CENTS[item.customSpecs.finish] ?? 0;
        const dialDelta = CONFIGURATOR_DIAL_DELTA_CENTS[item.customSpecs.dial] ?? 0;
        const baseDelta = CONFIGURATOR_BASE_DELTA_CENTS[item.customSpecs.base] ?? 0;
        const cleanEngraving = (item.customSpecs.engraving ?? '').trim().slice(0, 14).toUpperCase();
        const engravingCents = cleanEngraving.length > 0 ? 3000 : 0;
        const unitPriceCents = baseCents + finishDelta + dialDelta + baseDelta + engravingCents;

        subtotalCents += unitPriceCents * qty;
        verifiedItems.push({
          productSlug: item.productId,
          productName: `${item.customSpecs.model} (Custom)`,
          category: 'Studio Configurator',
          variantName: `${item.customSpecs.finish} · ${item.customSpecs.dial}`,
          variantHex: item.variantHex || '#191B20',
          unitPriceCents,
          quantity: qty,
          customSpecsJson: {
            model: item.customSpecs.model,
            finish: item.customSpecs.finish,
            dial: item.customSpecs.dial,
            base: item.customSpecs.base,
            ...(cleanEngraving ? { engraving: cleanEngraving } : {}),
            sku: item.customSpecs.sku,
          },
        });
      } else {
        const catalogProduct = catalogBySlug.get(item.productId);
        if (!catalogProduct) {
          throw new Error('Requested product was not found.');
        }
        const matchedVariant =
          catalogProduct.variantsJson.find((v) => v.name === item.variantName) ??
          catalogProduct.variantsJson[0];
        const unitPriceCents =
          catalogProduct.priceCents + Math.round((matchedVariant?.priceDelta ?? 0) * 100);

        subtotalCents += unitPriceCents * qty;
        verifiedItems.push({
          productSlug: catalogProduct.slug,
          productName: catalogProduct.name,
          category: catalogProduct.category,
          variantName: matchedVariant?.name ?? item.variantName,
          variantHex: matchedVariant?.hex ?? item.variantHex,
          unitPriceCents,
          quantity: qty,
          customSpecsJson: null,
        });
      }
    }

    const cleanedPromo = input.promoCode?.trim().toUpperCase() ?? '';
    const appliedPromo = VALID_PROMO_CODES.has(cleanedPromo) ? cleanedPromo : null;
    const discountCents = appliedPromo ? Math.round(subtotalCents * 0.1) : 0;
    const discountedSubtotalCents = subtotalCents - discountCents;
    const shippingCents =
      discountedSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FEE_CENTS;
    const totalCents = discountedSubtotalCents + shippingCents;

    const orderNumber = `MR-${1040 + Math.floor(Date.now() % 90000)}`;

    const createdOrder = await db.transaction(async (tx) => {
      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: user.id,
          status: 'Confirmed — Preparing Shipment',
          paymentMethod: input.paymentMethod,
          customerName: input.customerName,
          email: input.email,
          phone: input.phone,
          address: input.address,
          city: input.city,
          postalCode: input.postalCode,
          promoCode: appliedPromo,
          subtotalCents,
          discountCents,
          shippingCents,
          totalCents,
        })
        .returning();

      await tx.insert(orderItems).values(
        verifiedItems.map((vi) => ({
          orderId: insertedOrder.id,
          productSlug: vi.productSlug,
          productName: vi.productName,
          category: vi.category,
          variantName: vi.variantName,
          variantHex: vi.variantHex,
          unitPriceCents: vi.unitPriceCents,
          quantity: vi.quantity,
          customSpecsJson: vi.customSpecsJson,
        }))
      );

      return insertedOrder;
    });

    return {
      orderNumber: createdOrder.orderNumber,
      createdAt: createdOrder.createdAt.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: createdOrder.status as OrderRecord['status'],
      paymentMethod: createdOrder.paymentMethod as PaymentMethod,
      customerName: createdOrder.customerName,
      email: createdOrder.email,
      phone: createdOrder.phone,
      address: createdOrder.address,
      city: createdOrder.city,
      postalCode: createdOrder.postalCode,
      items: verifiedItems.map((vi, idx) => ({
        cartItemId: `${vi.productSlug}-${idx}`,
        productId: vi.productSlug,
        name: vi.productName,
        category: vi.category,
        unitPrice: vi.unitPriceCents / 100,
        quantity: vi.quantity,
        variantName: vi.variantName,
        variantHex: vi.variantHex,
        customSpecs: vi.customSpecsJson
          ? {
              model: vi.customSpecsJson.model ?? '',
              finish: vi.customSpecsJson.finish ?? '',
              dial: vi.customSpecsJson.dial ?? '',
              base: vi.customSpecsJson.base ?? '',
              engraving: vi.customSpecsJson.engraving,
              sku: vi.customSpecsJson.sku ?? '',
            }
          : undefined,
      })),
      subtotal: createdOrder.subtotalCents / 100,
      discount: createdOrder.discountCents / 100,
      shipping: createdOrder.shippingCents / 100,
      total: createdOrder.totalCents / 100,
    };
  } catch (error) {
    console.error('Database order creation failed:', error);
    if (
      error instanceof Error &&
      (error.message === 'Invalid item quantity.' ||
        error.message === 'Requested product was not found.')
    ) {
      throw error;
    }
    throw new Error('Unable to process order. Please try again later.', { cause: error });
  }
}
