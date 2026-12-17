import { MetadataRoute } from 'next';
import { tools, categories } from '@/config';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();

  // Static routes
  const staticRoutes = [
    {
      url: BASE_URL,
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${BASE_URL}/es`,
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${BASE_URL}/en`,
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 1,
    },
  ];

  // Locale-specific static pages
  const localePages = [
    'about',
    'blog',
    'contact',
    'help',
    'privacy',
    'terms',
    'cookies',
    'tools',
    'categories',
  ];

  const localeStaticRoutes = localePages.flatMap(page =>
    ['es', 'en'].map(locale => ({
      url: `${BASE_URL}/${locale}/${page}`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  );

  // Tool pages - from config
  const toolRoutes = tools.flatMap(tool =>
    ['es', 'en'].map(locale => ({
      url: `${BASE_URL}/${locale}${tool.href[locale as 'en' | 'es']}`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }))
  );

  // Category pages - from config
  const categoryRoutes = categories
    .filter(cat => cat.id !== 'all')
    .flatMap(category =>
      ['es', 'en'].map(locale => ({
        url: `${BASE_URL}/${locale}${category.href[locale as 'en' | 'es']}`,
        lastModified: currentDate,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
    );

  return [
    ...staticRoutes,
    ...localeStaticRoutes,
    ...toolRoutes,
    ...categoryRoutes,
  ];
}