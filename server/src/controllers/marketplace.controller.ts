import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { MarketplaceModel } from '../models/Marketplace';

export const getMarketplaceItems = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const { category, search, lat, lng } = req.query;

  const query: any = { status: 'active' };

  if (universityId) {
    query.universityId = universityId;
  }

  if (category) {
    query.category = category;
  }

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  let items;

  // Location-based sorting if coordinates are provided
  if (lat && lng) {
    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);

    items = await MarketplaceModel.aggregate([
      {
        $geoNear: {
          near: { type: 'Point' as const, coordinates: [longitude, latitude] as [number, number] },
          distanceField: 'distanceMeters',
          maxDistance: 20000, // 20km radius
          spherical: true,
          query,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'sellerId',
          foreignField: '_id',
          as: 'seller',
        },
      },
      { $unwind: '$seller' },
      {
        $project: {
          'seller.password': 0,
          'seller.email': 0,
        },
      },
      { $limit: 50 },
    ]);
  } else {
    items = await MarketplaceModel.find(query)
      .populate('sellerId', 'username avatarUrl level credibilityScore')
      .sort({ createdAt: -1 })
      .limit(50);
  }

  res.json({ success: true, data: items });
});

export const createMarketplaceItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  
  if (!universityId) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  const { title, description, price, category, condition, isNegotiable, images, location, locationName } = req.body;

  const item = await MarketplaceModel.create({
    sellerId: req.user?.id,
    universityId,
    title,
    description,
    price,
    category,
    condition,
    isNegotiable,
    images,
    location,
    locationName,
  });

  res.status(201).json({ success: true, data: item });
});

export const getMarketplaceItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const item = await MarketplaceModel.findById(req.params.id)
    .populate('sellerId', 'username avatarUrl level credibilityScore createdAt');

  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  // Increment views
  item.views += 1;
  await item.save();

  res.json({ success: true, data: item });
});
