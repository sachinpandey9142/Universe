import { Router } from 'express';
import { getMarketplaceItems, createMarketplaceItem, getMarketplaceItem, updateMarketplaceItem, deleteMarketplaceItem } from '../../controllers/marketplace.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { z } from 'zod';

export const marketplaceRouter = Router();

marketplaceRouter.use(authenticate(true));

const createItemSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(100),
    description: z.string().min(10).max(1000),
    price: z.number().min(0),
    category: z.enum(['books', 'electronics', 'furniture', 'vehicles', 'hostel', 'other']),
    condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
    isNegotiable: z.boolean().default(false),
    images: z.array(z.string().url()).min(1),
    location: z.object({
      type: z.literal('Point'),
      coordinates: z.tuple([z.number(), z.number()]),
    }),
    locationName: z.string().optional(),
  }),
});

marketplaceRouter.get('/', getMarketplaceItems);
marketplaceRouter.post('/', validate(createItemSchema), createMarketplaceItem);
marketplaceRouter.get('/:id', getMarketplaceItem);
marketplaceRouter.patch('/:id', updateMarketplaceItem);
marketplaceRouter.delete('/:id', deleteMarketplaceItem);
