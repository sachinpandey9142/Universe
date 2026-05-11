import { redis } from '../config/redis';
import { UniversityModel } from '../models/University';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';
const CACHE_TTL_SECONDS = 60 * 60 * 24; // 24 hours

export interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    amenity?: string;
    road?: string;
    city?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

export interface UniversitySuggestion {
  nominatimPlaceId: number;
  name: string;
  shortName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

/**
 * Search universities using OpenStreetMap Nominatim.
 * Results are cached in Redis (if available) or returned fresh.
 */
export async function searchUniversitiesFromNominatim(query: string): Promise<UniversitySuggestion[]> {
  if (!query || query.trim().length < 2) return [];

  const cacheKey = `uni:search:${query.toLowerCase().trim()}`;

  // Try cache first
  if (redis) {
    const cached = await redis.get(cacheKey).catch(() => null);
    if (cached) return JSON.parse(cached) as UniversitySuggestion[];
  }

  const params = new URLSearchParams({
    q: `${query} university`,
    format: 'json',
    addressdetails: '1',
    limit: '8',
    dedupe: '1',
    'accept-language': 'en',
  });

  const response = await fetch(`${NOMINATIM_BASE}?${params}`, {
    headers: {
      'User-Agent': 'CampusHub/1.0 (contact@campushub.app)',
      'Accept-Language': 'en',
    },
  });

  if (!response.ok) {
    throw new Error(`Nominatim error: ${response.status}`);
  }

  const data = (await response.json()) as NominatimResult[];

  const suggestions: UniversitySuggestion[] = data
    .filter((item) => {
      const name = item.display_name.toLowerCase();
      return (
        name.includes('university') ||
        name.includes('college') ||
        name.includes('institute') ||
        name.includes('iit') ||
        name.includes('nit') ||
        name.includes('iim')
      );
    })
    .map((item) => {
      const parts = item.display_name.split(',').map((p) => p.trim());
      const name = parts[0];
      const city =
        item.address?.city ??
        item.address?.road?.split(' ').slice(-1)[0] ??
        parts.find((p) => p.length > 2 && p.length < 30) ??
        '';
      const state = item.address?.state ?? '';
      const country = item.address?.country ?? 'India';

      // Build a short name from the first capital letters or first word
      const shortName = name
        .split(/\s+/)
        .filter((w) => w.length > 2 && w[0] === w[0].toUpperCase())
        .map((w) => w[0])
        .join('')
        .slice(0, 6)
        .toUpperCase();

      return {
        nominatimPlaceId: item.place_id,
        name,
        shortName: shortName || name.slice(0, 4).toUpperCase(),
        address: item.display_name,
        city,
        state,
        country,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
      };
    });

  // Cache results
  if (redis) {
    await redis.set(cacheKey, JSON.stringify(suggestions), 'EX', CACHE_TTL_SECONDS).catch(() => null);
  }

  return suggestions;
}

/**
 * Find or create a University document from a Nominatim suggestion.
 * Uses nominatimPlaceId for deduplication.
 */
export async function upsertUniversity(suggestion: UniversitySuggestion) {
  const existing = await UniversityModel.findOne({
    $or: [
      { nominatimPlaceId: suggestion.nominatimPlaceId },
      { name: { $regex: new RegExp(`^${escapeRegex(suggestion.name)}$`, 'i') } },
    ],
  });

  if (existing) return existing;

  const created = await UniversityModel.create({
    name: suggestion.name,
    shortName: suggestion.shortName,
    address: suggestion.address,
    city: suggestion.city,
    state: suggestion.state,
    country: suggestion.country,
    nominatimPlaceId: suggestion.nominatimPlaceId,
    location: {
      type: 'Point',
      coordinates: [suggestion.longitude, suggestion.latitude],
    },
  });

  return created;
}

/**
 * Find universities near a given coordinate (for feed proximity queries).
 */
export async function findNearbyUniversities(longitude: number, latitude: number, maxDistanceMeters = 50000) {
  return UniversityModel.find({
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [longitude, latitude] },
        $maxDistance: maxDistanceMeters,
      },
    },
  })
    .limit(5)
    .lean();
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
