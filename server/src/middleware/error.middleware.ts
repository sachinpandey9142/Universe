import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError('Route not found', 404));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  const normalized = error instanceof AppError ? error : new AppError('Internal server error');
  logger.error(normalized.message, normalized.details ?? error);
  res.status(normalized.statusCode).json({
    success: false,
    message: normalized.message,
    details: normalized.details,
  });
}
