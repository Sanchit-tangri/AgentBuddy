import { Track } from '../../types/curriculum.types';

export const systemDesignTrack: Track = {
  id: 'system-design',
  title: 'System Design',
  description:
    'Distributed systems, caching, load balancing, and high-scale architecture audits (powered by Architect tier).',
  recommendedTier: 'architect',
  locked: true,
  topics: [
    {
      id: 'sd-url-shortener',
      trackId: 'system-design',
      title: 'URL Shortener & Distributed IDs',
      summary: 'Base62 encoding, read/write ratio, Redis caching, and database partitioning.',
      gfgUrl: 'https://www.geeksforgeeks.org/system-design-url-shortening-service/',
      problemStatement: 'Locked: Unlocks in System Design phase (Architect tier).',
      supportedLanguages: ['typescript'],
      starterCode: {
        typescript: '// Locked: System Design track unlocks in a later phase.',
      },
      locked: true,
    },
  ],
};
