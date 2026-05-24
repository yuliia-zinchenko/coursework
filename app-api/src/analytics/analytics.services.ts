import { createHash } from 'node:crypto';
import { analyticsRepository } from './repositories/analytics.repository.ts';
import type {
  VideoAnalytics,
  VideoEventType,
} from './types/analytics.interface.ts';

const IP_HASH_SALT = process.env.ANALYTICS_IP_SALT ?? 'tagshop-default-salt';

export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return createHash('sha256').update(`${IP_HASH_SALT}|${ip}`).digest('hex').slice(0, 32);
}

export const analyticsService = {
  record(input: {
    videoId: string;
    type: VideoEventType;
    tagId: string | null;
    userAgent: string | null;
    ip: string | null;
  }): Promise<void> {
    return analyticsRepository.insert({
      videoId: input.videoId,
      type: input.type,
      tagId: input.tagId,
      userAgent: input.userAgent,
      ipHash: hashIp(input.ip),
    });
  },

  forVideo(videoId: string): Promise<VideoAnalytics> {
    return analyticsRepository.forVideo(videoId);
  },
};
