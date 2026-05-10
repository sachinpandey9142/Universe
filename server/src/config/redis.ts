import Redis from 'ioredis';
import { env } from './env';

export const redis = env.redisUrl ? new Redis(env.redisUrl, { maxRetriesPerRequest: 2 }) : null;

export async function connectRedis() {
  if (!redis) return null;
  await redis.ping();
  return redis;
}
