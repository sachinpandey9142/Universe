import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn as any });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn as any });
}

export function verifyAccessToken<T>(token: string) {
  return jwt.verify(token, env.jwtAccessSecret) as T;
}

export function verifyRefreshToken<T>(token: string) {
  return jwt.verify(token, env.jwtRefreshSecret) as T;
}
