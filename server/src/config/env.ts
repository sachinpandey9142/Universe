import dotenv from 'dotenv';

dotenv.config();

const asNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: asNumber(process.env.PORT, 4000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/campushub',
  redisUrl: process.env.REDIS_URL || undefined,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:8081',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:8081',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? 'campushub-access-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? 'campushub-refresh-secret',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
  },
};
