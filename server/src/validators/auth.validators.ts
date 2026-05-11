import { z } from 'zod';

const geoLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const signupSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(24).regex(/^[a-z0-9_]+$/, 'Username may only contain lowercase letters, numbers, and underscores'),
    fullName: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
    // New location-based university fields (replaces universityCode)
    universityName: z.string().min(3).max(200),
    universityShortName: z.string().min(1).max(20).optional(),
    universityAddress: z.string().max(500).optional(),
    universityCity: z.string().min(1).max(100),
    universityState: z.string().max(100).optional(),
    universityCountry: z.string().max(100).optional().default('India'),
    universityLatitude: z.number().min(-90).max(90),
    universityLongitude: z.number().min(-180).max(180),
    nominatimPlaceId: z.number().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
});

export const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(10) }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({ email: z.string().email() }),
});
