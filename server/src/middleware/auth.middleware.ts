import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { verifyAccessToken } from '../utils/jwt';

export type AuthenticatedRequest = Request & {
  user?: {
    sub: string; // User ID from JWT
    id?: string; // Alias for backward compatibility
    role: 'student' | 'moderator' | 'admin';
    universityId?: string;
  };
};

export function authenticate(optional = false) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      if (optional) return next();
      return next(new AppError('Unauthorized', 401));
    }

    try {
      const decoded = verifyAccessToken<any>(token);
      req.user = {
        sub: decoded.sub,
        id: decoded.sub, // Alias for convenience
        role: decoded.role,
        universityId: decoded.universityId,
      };
      next();
    } catch {
      next(new AppError('Invalid token', 401));
    }
  };
}

export function authorize(...roles: Array<'student' | 'moderator' | 'admin'>) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Unauthorized', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Forbidden', 403));
    }
    next();
  };
}
