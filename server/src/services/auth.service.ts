import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel } from '../models/User';
import { RefreshTokenModel } from '../models/RefreshToken';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { upsertUniversity, UniversitySuggestion } from './university.service';

export type SafeUser = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  universityId: string;
  universityName: string;
  universityShortName: string;
  campusLatitude: number | null;
  campusLongitude: number | null;
  city: string;
  state: string;
  role: 'student' | 'moderator' | 'admin';
  xp: number;
  credibilityScore: number;
  level: string;
  avatarUrl?: string;
  verifiedEmail: boolean;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function sanitizeUser(user: any): SafeUser {
  return {
    id: String(user._id),
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    universityId: String(user.universityId),
    universityName: user.universityName ?? '',
    universityShortName: user.universityShortName ?? '',
    campusLatitude: user.campusLocation?.coordinates?.[1] ?? null,
    campusLongitude: user.campusLocation?.coordinates?.[0] ?? null,
    city: user.city ?? '',
    state: user.state ?? '',
    role: user.role,
    xp: user.xp,
    credibilityScore: user.credibilityScore,
    level: user.level,
    avatarUrl: user.avatarUrl,
    verifiedEmail: user.verifiedEmail,
  };
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function issueTokenPair(payload: Record<string, string>) {
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export interface RegisterStudentInput {
  username: string;
  fullName: string;
  email: string;
  password: string;
  // Location-based university (replaces universityCode)
  universityName: string;
  universityShortName?: string;
  universityAddress?: string;
  universityCity: string;
  universityState?: string;
  universityCountry?: string;
  universityLatitude: number;
  universityLongitude: number;
  nominatimPlaceId?: number;
}

export async function registerStudent(input: RegisterStudentInput) {
  // 1. Upsert the university document (find or create)
  const universitySuggestion: UniversitySuggestion = {
    nominatimPlaceId: input.nominatimPlaceId ?? 0,
    name: input.universityName,
    shortName: input.universityShortName ?? input.universityName.slice(0, 4).toUpperCase(),
    address: input.universityAddress ?? '',
    city: input.universityCity,
    state: input.universityState ?? '',
    country: input.universityCountry ?? 'India',
    latitude: input.universityLatitude,
    longitude: input.universityLongitude,
  };

  const university = await upsertUniversity(universitySuggestion);

  // 2. Check for existing user
  const existing = await UserModel.findOne({
    $or: [{ email: input.email }, { username: input.username.toLowerCase() }],
  });
  if (existing) {
    throw new AppError('Email or username already in use', 409);
  }

  // 3. Create user with geolocation data
  const user = await UserModel.create({
    username: input.username.toLowerCase(),
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    passwordHash: await hashPassword(input.password),
    universityId: university._id,
    universityName: university.name,
    universityShortName: (university as any).shortName,
    campusLocation: {
      type: 'Point',
      coordinates: [input.universityLongitude, input.universityLatitude],
    },
    city: input.universityCity,
    state: input.universityState ?? '',
    country: input.universityCountry ?? 'India',
    role: 'student',
    xp: 0,
    credibilityScore: 0,
    level: 'Freshman',
  });

  // 4. Issue tokens
  const tokens = await issueTokenPair({
    sub: String(user._id),
    role: user.role,
    universityId: String(user.universityId),
  });

  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: hashToken(tokens.refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return { user: sanitizeUser(user.toObject()), tokens };
}

export async function loginStudent(input: { email: string; password: string }) {
  const user = await UserModel.findOne({ email: input.email.toLowerCase() });
  if (!user) throw new AppError('Invalid email or password', 401);

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const tokens = await issueTokenPair({
    sub: String(user._id),
    role: user.role,
    universityId: String(user.universityId),
  });

  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: hashToken(tokens.refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return { user: sanitizeUser(user.toObject()), tokens };
}

export async function rotateRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const record = await RefreshTokenModel.findOne({ tokenHash, revokedAt: null });
  if (!record) throw new AppError('Refresh token expired', 401);

  const user = await UserModel.findById(record.userId);
  if (!user) throw new AppError('User not found', 404);

  record.revokedAt = new Date();
  await record.save();

  const tokens = await issueTokenPair({
    sub: String(user._id),
    role: user.role,
    universityId: String(user.universityId),
  });

  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: hashToken(tokens.refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return { user: sanitizeUser(user.toObject()), tokens };
}
