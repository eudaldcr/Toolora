import { MetadataRoute } from 'next';
import { tools, categories } from '@/config';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.vercel.app';

export default function robots(): MetadataRoute.Robots {
  // Tool routes for sitemap reference
  const toolPaths = tools.flatMap(tool =>
    ['es', 'en'].map(locale => `/${locale}${tool.href[locale as 'en' | 'es']}`)
  );

  // Category paths
  const categoryPaths = categories
    .filter(cat => cat.id !== 'all')
    .flatMap(category =>
      ['es', 'en'].map(locale => `/${locale}${category.href[locale as 'en' | 'es']}`)
    );

  // Static locale pages
  const localePages = [
    'about', 'blog', 'contact', 'help', 'privacy', 'terms', 'cookies', 'tools', 'categories'
  ];

  const staticPaths = localePages.flatMap(page =>
    ['es', 'en'].map(locale => `/${locale}/${page}`)
  );

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/es',
          '/en',
          ...staticPaths,
          ...toolPaths,
          ...categoryPaths,
        ],
        disallow: [
          '/api/',
          '/_next/',
          '/_vercel/',
          '/images/',
          '/favicon.ico',
          '/robots.txt',
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}