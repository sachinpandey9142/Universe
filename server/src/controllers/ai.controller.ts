import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { aiAssistantService } from '../services/ai-assistant.service';

export const askAssistant = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { query, lat, lng } = req.body;
  const userId = req.user?.id;
  const universityId = req.user?.universityId;

  if (!universityId) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  const location = lat && lng ? { lat, lng } : undefined;

  const response = await aiAssistantService.processQuery(query, userId as string, universityId as string, location);

  res.json({ success: true, data: response });
});
