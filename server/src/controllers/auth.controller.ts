import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import {
  loginStudent,
  registerStudent,
  rotateRefreshToken,
  sanitizeUser,
} from '../services/auth.service';
import { env } from '../config/env';
import { UserModel } from '../models/User';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.nodeEnv === 'production',
  path: '/',
};

const JWT_ACCESS_EXPIRES_IN = 15 * 60; // seconds

function buildUserResponse(user: ReturnType<typeof sanitizeUser>) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    universityId: user.universityId,
    universityName: user.universityName,
    universityShortName: user.universityShortName,
    campusLatitude: user.campusLatitude,
    campusLongitude: user.campusLongitude,
    city: user.city,
    state: user.state,
    role: user.role,
    xp: user.xp,
    credibilityScore: user.credibilityScore,
    level: user.level,
    avatarUrl: user.avatarUrl,
  };
}

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await registerStudent({
    username: req.body.username,
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    universityName: req.body.universityName,
    universityShortName: req.body.universityShortName,
    universityAddress: req.body.universityAddress,
    universityCity: req.body.universityCity,
    universityState: req.body.universityState,
    universityCountry: req.body.universityCountry,
    universityLatitude: req.body.universityLatitude,
    universityLongitude: req.body.universityLongitude,
    nominatimPlaceId: req.body.nominatimPlaceId,
  });

  res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  res.status(201).json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    user: buildUserResponse(user),
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await loginStudent({
    email: req.body.email,
    password: req.body.password,
  });

  res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  res.json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    user: buildUserResponse(user),
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body.refreshToken ?? req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: 'Refresh token required' });

  const { user, tokens } = await rotateRefreshToken(token);

  res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  res.json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    user: buildUserResponse(user),
  });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('refreshToken', cookieOptions);
  res.json({ success: true });
});

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.sub;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const user = await UserModel.findById(userId).lean();
  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json(buildUserResponse(sanitizeUser(user)));
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  // TODO: Implement OTP verification
  res.json({ success: true, verified: true });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  // TODO: Implement password reset
  res.json({ success: true, message: 'Password reset email queued' });
});

export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
  // TODO: Implement Google OAuth
  res.json({ success: true, message: 'Google auth endpoint' });
});
