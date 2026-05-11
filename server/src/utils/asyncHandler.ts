import type { NextFunction, Request, RequestHandler, Response } from 'express';

export function asyncHandler(handler: (req: any, res: Response, next: NextFunction) => Promise<any> | any): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
