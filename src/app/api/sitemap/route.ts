import { tools, categories } from '@/config';

export async function GET() {
  const baseUrl = 'https://toolora.com';
  const locales = ['en', 'es'];

  const staticPaths = [
    '',
    '/tools',
    '/categories',
    '/image-studio',
    '/about',
    '/contact',
    '/privacy',
    '/cookies',
    '/terms',
  ];

  const toolPaths = tools.map(tool => {
    const enPath = tool.href.en;
    const esPath = tool.href.es;
    return { en: enPath, es: esPath };
  });

  const categoryPaths = categories.map(cat => ({
    en: cat.href.en,
    es: cat.href.es,
  }));

  const urls = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      urls.push({
        url: `${baseUrl}/${locale}${path}`,
        lastmod: new Date().toISOString().split('T')[0],
        changefreq: 'weekly',
        priority: path === '' ? 1.0 : 0.8,
        alternates: {
          languages: {
            en: `${baseUrl}/en${path}`,
            es: `${baseUrl}/es${path === '/image-studio' ? '/editor-imagenes' : path}`,
            'x-default': `${baseUrl}/en${path}`,
          },
        },
      });
    }

    for (const tool of toolPaths) {
      urls.push({
        url: `${baseUrl}/${locale}${tool[locale as 'en' | 'es']}`,
        lastmod: new Date().toISOString().split('T')[0],
        changefreq: 'monthly',
        priority: 0.7,
        alternates: {
          languages: {
            en: `${baseUrl}/en${tool.en}`,
            es: `${baseUrl}/es${tool.es}`,
            'x-default': `${baseUrl}/en${tool.en}`,
          },
        },
      });
    }

    for (const cat of categoryPaths) {
      urls.push({
        url: `${baseUrl}/${locale}${cat[locale as 'en' | 'es']}`,
        lastmod: new Date().toISOString().split('T')[0],
        changefreq: 'weekly',
        priority: 0.6,
        alternates: {
          languages: {
            en: `${baseUrl}/en${cat.en}`,
            es: `${baseUrl}/es${cat.es}`,
            'x-default': `${baseUrl}/en${cat.en}`,
          },
        },
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(url => `  <url>
    <loc>${url.url}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${url.alternates.languages.en}" />
    <xhtml:link rel="alternate" hreflang="es" href="${url.alternates.languages.es}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${url.alternates.languages['x-default']}" />
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}