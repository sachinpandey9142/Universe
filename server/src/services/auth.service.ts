import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel } from '../models/User';
import { RefreshTokenModel } from '../models/RefreshToken';
import { UniversityModel } from '../models/University';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken } from '../utils/jwt';

export type SafeUser = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  universityId: string;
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

export function sanitizeUser(user: { _id: unknown; username: string; fullName: string; email: string; universityId: unknown; role: 'student' | 'moderator' | 'admin'; xp: number; credibilityScore: number; level: string; avatarUrl?: string; verifiedEmail: boolean; }) {
  return {
    id: String(user._id),
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    universityId: String(user.universityId),
    role: user.role,
    xp: user.xp,
    credibilityScore: user.credibilityScore,
    level: user.level,
    avatarUrl: user.avatarUrl,
    verifiedEmail: user.verifiedEmail,
  } satisfies SafeUser;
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

export async function registerStudent(input: {
  username: string;
  fullName: string;
  email: string;
  password: string;
  universityCode: string;
}) {
  const university = await UniversityModel.findOne({ code: input.universityCode });
  if (!university) {
    throw new AppError('University not found', 404);
  }

  const existing = await UserModel.findOne({ $or: [{ email: input.email }, { username: input.username }] });
  if (existing) {
    throw new AppError('User already exists', 409);
  }

  const user = await UserModel.create({
    username: input.username,
    fullName: input.fullName,
    email: input.email,
    passwordHash: await hashPassword(input.password),
    universityId: university._id,
    role: 'student',
    xp: 0,
    credibilityScore: 0,
    level: 'Freshman',
  });

  const tokens = await issueTokenPair({ sub: String(user._id), role: user.role, universityId: String(user.universityId) });
  const refreshTokenHash = hashToken(tokens.refreshToken);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: refreshTokenHash,
    expiresAt,
  });

  return { user: sanitizeUser(user.toObject()), tokens };
}

export async function loginStudent(input: { email: string; password: string }) {
  const user = await UserModel.findOne({ email: input.email });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const tokens = await issueTokenPair({ sub: String(user._id), role: user.role, universityId: String(user.universityId) });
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
  if (!record) {
    throw new AppError('Refresh token expired', 401);
  }

  const user = await UserModel.findById(record.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  record.revokedAt = new Date();
  await record.save();

  const tokens = await issueTokenPair({ sub: String(user._id), role: user.role, universityId: String(user.universityId) });
  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: hashToken(tokens.refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return { user: sanitizeUser(user.toObject()), tokens };
}
