export async function GET() {
  const baseUrl = 'https://toolora.com';

  const robots = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/api/sitemap

# Disallow admin and API routes
Disallow: /api/
Disallow: /_next/
Disallow: /*.json$

# Crawl-delay for polite crawling
Crawl-delay: 10`;

  return new Response(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}