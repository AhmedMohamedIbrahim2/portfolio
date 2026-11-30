import type {MetadataRoute} from 'next';
import {projects} from '@/content/projects';

const BASE = 'https://ahmedmohameddata.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of ['en', 'ar']) {
    entries.push({url: `${BASE}/${locale}`, changeFrequency: 'monthly', priority: 1});
    for (const p of projects) {
      entries.push({url: `${BASE}/${locale}/work/${p.slug}`, changeFrequency: 'monthly', priority: 0.8});
    }
  }
  return entries;
}
