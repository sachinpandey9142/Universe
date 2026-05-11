import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { searchUniversitiesFromNominatim, findNearbyUniversities } from '../services/university.service';
import { UniversityModel } from '../models/University';
import { AppError } from '../utils/AppError';

/**
 * GET /api/v1/universities/search?q=lovely+professional
 * Returns autocomplete suggestions from Nominatim + local DB.
 */
export const searchUniversities = asyncHandler(async (req: Request, res: Response) => {
  const q = String(req.query.q ?? '').trim();

  if (q.length < 2) {
    return res.json({ results: [] });
  }

  // First try local DB (already registered universities)
  const localResults = await UniversityModel.find(
    { $text: { $search: q } },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(4)
    .lean();

  // Then fetch from Nominatim for additional suggestions
  const nominatimResults = await searchUniversitiesFromNominatim(q);

  // Merge — local results first (they are already in DB), then Nominatim additions
  const localIds = new Set(localResults.map((u) => u.nominatimPlaceId).filter(Boolean));
  const freshNominatim = nominatimResults.filter((r) => !localIds.has(r.nominatimPlaceId));

  const localFormatted = localResults.map((u: any) => ({
    source: 'db' as const,
    nominatimPlaceId: u.nominatimPlaceId,
    name: u.name,
    shortName: u.shortName,
    address: u.address ?? '',
    city: u.city,
    state: u.state ?? '',
    country: u.country ?? 'India',
    latitude: u.location?.coordinates?.[1] ?? 0,
    longitude: u.location?.coordinates?.[0] ?? 0,
    verified: u.verified ?? false,
  }));

  const nominatimFormatted = freshNominatim.map((u) => ({
    source: 'nominatim' as const,
    ...u,
    verified: false,
  }));

  return res.json({ results: [...localFormatted, ...nominatimFormatted].slice(0, 8) });
});

/**
 * GET /api/v1/universities/nearby?lat=31.25&lng=75.70&radius=50
 * Returns universities near a coordinate (radius in km, default 50).
 */
export const nearbyUniversities = asyncHandler(async (req: Request, res: Response) => {
  const lat = parseFloat(String(req.query.lat ?? '0'));
  const lng = parseFloat(String(req.query.lng ?? '0'));
  const radiusKm = Math.min(parseFloat(String(req.query.radius ?? '50')), 200);

  if (!lat || !lng) throw new AppError('lat and lng are required', 400);

  const results = await findNearbyUniversities(lng, lat, radiusKm * 1000);

  return res.json({
    results: results.map((u: any) => ({
      id: u._id.toString(),
      name: u.name,
      shortName: u.shortName,
      city: u.city,
      state: u.state,
      country: u.country,
      latitude: u.location.coordinates[1],
      longitude: u.location.coordinates[0],
      verified: u.verified,
    })),
  });
});

/**
 * GET /api/v1/universities/:id
 */
export const getUniversity = asyncHandler(async (req: Request, res: Response) => {
  const uni = await UniversityModel.findById(req.params.id).lean();
  if (!uni) throw new AppError('University not found', 404);

  return res.json({
    id: (uni as any)._id.toString(),
    name: (uni as any).name,
    shortName: (uni as any).shortName,
    city: (uni as any).city,
    state: (uni as any).state,
    country: (uni as any).country,
    address: (uni as any).address,
    latitude: (uni as any).location?.coordinates?.[1],
    longitude: (uni as any).location?.coordinates?.[0],
    verified: (uni as any).verified,
    geoFenceRadiusMeters: (uni as any).geoFenceRadiusMeters,
  });
});
