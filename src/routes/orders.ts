import { Router } from 'express';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { createOrderInDb, getOrdersForFirebaseUid } from '../db/queries.ts';
import type { PaymentMethod } from '../types.ts';

export const ordersRouter = Router();

ordersRouter.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const rows = await getOrdersForFirebaseUid(uid);
    res.json({ orders: rows });
  } catch (error: unknown) {
    console.error('Failed to fetch orders:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch orders';
    res.status(500).json({ error: message });
  }
});

ordersRouter.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const userEmail = req.user!.email ?? '';
    const body = req.body as Record<string, unknown>;

    const paymentMethod = body.paymentMethod === 'cod' ? 'cod' : body.paymentMethod === 'card' ? 'card' : null;
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const address = typeof body.address === 'string' ? body.address.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const postalCode = typeof body.postalCode === 'string' ? body.postalCode.trim() : '';
    const promoCode = typeof body.promoCode === 'string' ? body.promoCode.trim() : undefined;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (
      !paymentMethod ||
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !postalCode ||
      rawItems.length === 0
    ) {
      res.status(400).json({ error: 'All shipping fields, payment method, and at least one item are required.' });
      return;
    }

    const sanitizedItems = rawItems.map((entry) => {
      const item = entry as Record<string, unknown>;
      const customRaw = item.customSpecs as Record<string, unknown> | undefined;
      return {
        productId: typeof item.productId === 'string' ? item.productId : '',
        quantity: typeof item.quantity === 'number' ? item.quantity : 0,
        variantName: typeof item.variantName === 'string' ? item.variantName : '',
        variantHex: typeof item.variantHex === 'string' ? item.variantHex : '#111214',
        customSpecs:
          customRaw && typeof customRaw === 'object'
            ? {
                model: typeof customRaw.model === 'string' ? customRaw.model : '',
                finish: typeof customRaw.finish === 'string' ? customRaw.finish : '',
                dial: typeof customRaw.dial === 'string' ? customRaw.dial : '',
                base: typeof customRaw.base === 'string' ? customRaw.base : '',
                engraving: typeof customRaw.engraving === 'string' ? customRaw.engraving : undefined,
                sku: typeof customRaw.sku === 'string' ? customRaw.sku : '',
              }
            : undefined,
      };
    });

    const created = await createOrderInDb({
      uid,
      userEmail: userEmail || email,
      paymentMethod: paymentMethod as PaymentMethod,
      customerName,
      email,
      phone,
      address,
      city,
      postalCode,
      promoCode,
      items: sanitizedItems,
    });

    res.status(201).json({ order: created });
  } catch (error: unknown) {
    console.error('Failed to create order:', error);
    if (
      error instanceof Error &&
      (error.message === 'Invalid item quantity.' ||
        error.message === 'Requested product was not found.')
    ) {
      res.status(400).json({ error: error.message });
      return;
    }
    const message = error instanceof Error ? error.message : 'Failed to create order';
    res.status(500).json({ error: message });
  }
});
