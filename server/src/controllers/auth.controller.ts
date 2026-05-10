import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { loginStudent, registerStudent, rotateRefreshToken, sanitizeUser } from '../services/auth.service';
import { env } from '../config/env';
import { UserModel } from '../models/User';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.nodeEnv === 'production',
  path: '/',
};

// JWT expiry times in seconds
const JWT_ACCESS_EXPIRES_IN = 15 * 60; // 15 minutes
const JWT_REFRESH_EXPIRES_IN = 30 * 24 * 60 * 60; // 30 days

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await registerStudent({
    username: req.body.username,
    fullName: req.body.fullName || req.body.username,
    email: req.body.email,
    password: req.body.password,
    universityCode: req.body.universityId,
  });

  res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  res.status(201).json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      university: user.universityId,
      avatar: user.avatarUrl,
      xp: user.xp,
      level: user.level,
    },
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
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      university: user.universityId,
      avatar: user.avatarUrl,
      xp: user.xp,
      level: user.level,
    },
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body.refreshToken ?? req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({ error: 'Refresh token required' });
  }

  const { user, tokens } = await rotateRefreshToken(token);

  res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  res.json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      university: user.universityId,
      avatar: user.avatarUrl,
      xp: user.xp,
      level: user.level,
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  res.clearCookie('refreshToken', cookieOptions);
  res.json({ success: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.sub;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user._id.toString(),
    email: user.email,
    username: user.username,
    university: user.universityId.toString(),
    avatar: user.avatarUrl,
    xp: user.xp,
    level: user.level,
  });
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, otp } = req.body;
  // TODO: Implement OTP verification with actual OTP service
  res.json({ success: true, verified: true });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  // TODO: Implement password reset email sending
  res.json({ success: true, message: 'Password reset email queued' });
});

export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
  // TODO: Implement Google OAuth authentication
  res.json({ success: true, message: 'Google auth is wired on the backend contract' });
});
