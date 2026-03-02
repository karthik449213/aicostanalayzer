import { Injectable, Logger } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class CacheService {
  private client: Redis;
  private logger = new Logger(CacheService.name);

  constructor() {
    // Upstash or local redis via URL
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    this.client = new Redis(url);
  }

  buildKey(messages: any[], temperature: number, model: string) {
    const hash = require('crypto')
      .createHash('sha256')
      .update(JSON.stringify({ messages, temperature, model }))
      .digest('hex');
    return `cache:${hash}`;
  }

  async get(key: string) {
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      this.logger.error('redis get error', err);
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds = 3600) {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.error('redis set error', err);
    }
  }
}
