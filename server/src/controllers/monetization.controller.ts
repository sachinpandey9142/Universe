import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AdCampaignModel } from '../models/AdCampaign';

export const getTargetedAds = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const { type } = req.query; // context where ad is shown (e.g. 'hostel' feed)

  const query: any = {
    status: 'active',
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() },
    $expr: { $lt: ['$spent', '$budget'] } // Only show ads with remaining budget
  };

  if (universityId) {
    query.universityIds = universityId;
  }

  if (type) {
    query.type = type;
  }

  // Get random active ad
  const ads = await AdCampaignModel.aggregate([
    { $match: query },
    { $sample: { size: 1 } },
    {
      $project: {
        title: 1,
        description: 1,
        mediaUrl: 1,
        targetUrl: 1,
        type: 1
      }
    }
  ]);

  if (ads.length > 0) {
    // Record impression asynchronously
    AdCampaignModel.findByIdAndUpdate(ads[0]._id, { $inc: { views: 1 } }).exec();
    
    // Label ad for UI
    return res.json({ success: true, data: { ...ads[0], isSponsored: true } });
  }

  res.json({ success: true, data: null });
});

export const clickAd = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { adId } = req.params;

  // Simple CPC (Cost Per Click) model - e.g. 10 units per click
  await AdCampaignModel.findByIdAndUpdate(adId, { 
    $inc: { clicks: 1, spent: 10 } 
  });

  res.json({ success: true });
});
