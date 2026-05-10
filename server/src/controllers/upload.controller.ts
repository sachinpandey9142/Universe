import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { uploadBufferToCloudinary } from '../services/upload.service';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export const uploadMedia = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const file = (req as any).file;
  if (!file) {
    return res.status(400).json({ error: 'No file provided' });
  }

  const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';
  const { url, publicId } = await uploadBufferToCloudinary(file.buffer, 'campushub', resourceType);

  res.status(201).json({
    url,
    publicId,
  });
});
