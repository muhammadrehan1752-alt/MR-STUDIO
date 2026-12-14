import { Router } from 'express';
import { listProducts } from '../db/queries.ts';

export const productsRouter = Router();

productsRouter.get('/', async (_req, res) => {
  try {
    const items = await listProducts();
    res.json({ products: items });
  } catch (error: unknown) {
    console.error('Failed to fetch products:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch products';
    res.status(500).json({ error: message });
  }
});
