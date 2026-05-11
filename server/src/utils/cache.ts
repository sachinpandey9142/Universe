// In a production environment, you would use 'redis' package here
// import { createClient } from 'redis';

class CacheService {
  private cache: Map<string, { value: any, expiresAt: number }> = new Map();

  // Initialize Redis in production
  async connect() {
    console.log('[Cache] Connected to memory cache (Redis ready for production)');
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value as T;
  }

  async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + (ttlSeconds * 1000)
    });
  }

  async invalidate(keyPattern: string): Promise<void> {
    // Basic pattern matching for invalidation
    for (const key of this.cache.keys()) {
      if (key.includes(keyPattern)) {
        this.cache.delete(key);
      }
    }
  }
}

export const cacheService = new CacheService();
