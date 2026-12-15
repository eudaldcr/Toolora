# SEO Documentation

## Overview

Toolora implements comprehensive SEO best practices for organic traffic acquisition.

## Technical SEO

### Metadata

Each page generates dynamic metadata via `generateMetadata()`:

```typescript
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: t('defaultTitle'),
    description: t('defaultDescription'),
    alternates: {
      canonical: `https://toolora.com/${locale}/tool-name`,
      languages: {
        en: 'https://toolora.com/en/tool-name',
        es: 'https://toolora.com/es/herramienta-nombre',
        'x-default': 'https://toolora.com/en/tool-name',
      },
    },
    openGraph: { ... },
    twitter: { ... },
    robots: { index: true, follow: true },
  };
}
```

### Structured Data (JSON-LD)

Each tool page includes:

- **SoftwareApplication** - Tool information
- **FAQPage** - FAQ structured data
- **BreadcrumbList** - Navigation breadcrumbs
- **WebSite** - Site-wide search action

### Hreflang

Automatic hreflang for all pages:

```html
<link rel="alternate" hreflang="en" href="https://toolora.com/en/tool" />
<link rel="alternate" hreflang="es" href="https://toolora.com/es/herramienta" />
<link rel="alternate" hreflang="x-default" href="https://toolora.com/en/tool" />
```

### Canonical URLs

Self-referencing canonical on every page prevents duplicate content.

## Sitemap

### Generation

Dynamic sitemap at `/api/sitemap` (rewritten to `/sitemap.xml`):

- All localized pages
- All tools in both languages
- All categories
- Proper priority and changefreq
- Hreflang annotations

### Structure

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://toolora.com/en/image-compressor</loc>
    <lastmod>2025-01-15</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="en" href="..." />
    <xhtml:link rel="alternate" hreflang="es" href="..." />
    <xhtml:link rel="alternate" hreflang="x-default" href="..." />
  </url>
</urlset>
```

## Robots.txt

Located at `/api/robots` (rewritten to `/robots.txt`):

```
User-agent: *
Allow: /

Sitemap: https://toolora.com/api/sitemap

Disallow: /api/
Disallow: /_next/
Disallow: /*.json$

Crawl-delay: 10
```

## Content SEO

### Page Structure

Each tool page includes:

1. **H1** - Tool name with primary keyword
2. **Introduction** - 150-300 words, natural keyword usage
3. **Functional Tool** - Interactive component
4. **Features** - Bullet list with secondary keywords
5. **Use Cases** - Real-world applications
6. **FAQ** - 4-6 questions with schema markup
7. **Internal Links** - Related tools and categories

### Keyword Strategy

| Tool | Primary Keyword | Secondary Keywords |
|------|-----------------|-------------------|
| Image Compressor | image compressor | compress images online, reduce image size |
| Image to WebP | convert to webp | webp converter, jpg to webp |
| Image Resizer | resize image | image resizer online, change image dimensions |
| PDF Merger | merge pdf | combine pdf files, pdf joiner |
| PDF Splitter | split pdf | split pdf pages, extract pdf pages |
| QR Code Generator | qr code generator | create qr code, qr maker |
| Word Counter | word counter | count words, character counter |
| JSON Formatter | json formatter | format json, json beautifier |
| Password Generator | password generator | strong password generator, random password |
| Percentage Calculator | percentage calculator | calculate percentage, percent calculator |

### Content Guidelines

- **Original content** - No copied descriptions
- **Natural language** - Write for humans, not algorithms
- **Bilingual quality** - Native-level translations, not machine
- **Regular updates** - Refresh content quarterly
- **User intent** - Match search intent (informational + transactional)

## Performance SEO

### Core Web Vitals

Target metrics:
- **LCP** < 2.5s
- **INP** < 200ms
- **CLS** < 0.1

Optimizations:
- Code splitting per tool
- Lazy loading heavy components
- Optimized images (AVIF/WebP)
- Preconnect to third-party domains
- Font optimization (font-display: swap)

### Mobile-First

- Responsive design (Tailwind)
- Touch-friendly targets (44px min)
- No intrusive interstitials
- Fast mobile rendering

## International SEO

### Language Targeting

- Separate URLs per language (`/en/`, `/es/`)
- Proper hreflang implementation
- Localized content (not just translated)
- Country-agnostic (no geo-targeting)

### Spanish Market

- Native Spanish content
- Regional keyword research
- Cultural adaptations
- Local search engine optimization (Google.es, Bing.es)

## Search Console Setup

### Google Search Console

1. Add property: `https://toolora.com`
2. Verify ownership (DNS or HTML tag)
3. Submit sitemap: `https://toolora.com/sitemap.xml`
4. Monitor:
   - Index coverage
   - Search performance
   - Core Web Vitals
   - Manual actions

### Bing Webmaster Tools

1. Add site: `https://toolora.com`
2. Verify ownership
3. Submit sitemap
4. Configure IndexNow (optional)
5. Monitor crawl stats

## IndexNow

For faster indexing of new/updated content:

```bash
# Submit URL
curl "https://www.bing.com/indexnow?url=https://toolora.com/en/new-tool&key=YOUR_KEY"
```

## Monitoring & Reporting

### Key Metrics

| Metric | Target | Tool |
|--------|--------|------|
| Organic Traffic | +20% MoM | GSC/GA |
| Indexed Pages | 100% tools | GSC |
| Avg Position | Top 10 for primary | GSC |
| CTR | >3% | GSC |
| Core Web Vitals | All green | PageSpeed |

### Monthly Checklist

- [ ] Submit new pages to GSC
- [ ] Check index coverage errors
- [ ] Review search queries for opportunities
- [ ] Update outdated content
- [ ] Check Core Web Vitals
- [ ] Monitor competitor rankings
- [ ] Review backlink profile

## Content Expansion Strategy

### Programmatic SEO (Future)

Template pages for:
- `Compress Images for [Platform]`
- `[Platform] Image Resizer`
- `Convert [Format] to [Format]`
- `Batch [Operation] Tools`

Requirements:
- Unique functional content per page
- Platform-specific presets
- Real use cases
- Not thin/duplicate content

### Blog/Resources (Future)

Content pillars:
- Image optimization guides
- PDF workflow tutorials
- Developer tool tips
- Productivity hacks

Target: 2-4 articles/month per language.

## Technical Checklist

### Pre-Launch

- [ ] All pages have unique titles/descriptions
- [ ] Hreflang implemented correctly
- [ ] Sitemap accessible and valid
- [ ] Robots.txt allows crawling
- [ ] Structured data validates (Rich Results Test)
- [ ] Core Web Vitals pass
- [ ] Mobile usability passes
- [ ] No index/nofollow on staging

### Post-Launch

- [ ] Submit to GSC and Bing
- [ ] Monitor indexation daily (first week)
- [ ] Check for crawl errors
- [ ] Verify rich snippets appear
- [ ] Set up alerts for ranking drops

## Tools & Resources

- **Google Search Console** - Primary monitoring
- **Bing Webmaster Tools** - Secondary monitoring
- **PageSpeed Insights** - Core Web Vitals
- **Rich Results Test** - Structured data validation
- **Mobile-Friendly Test** - Mobile usability
- **Screaming Frog** - Technical audits
- **Ahrefs/Semrush** - Keyword research & tracking