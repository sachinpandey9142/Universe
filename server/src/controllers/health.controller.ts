import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';

export const health = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, service: 'CampusHub API', uptime: process.uptime() });
});
