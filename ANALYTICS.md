# Analytics Documentation

## Overview

Toolora uses **Umami Analytics** for privacy-friendly, cookie-less web analytics.

## Why Umami?

- ✅ No cookies required
- ✅ No personal data collected
- ✅ Anonymizes IP addresses
- ✅ GDPR/CCPA compliant by default
- ✅ Lightweight (~3KB)
- ✅ Open source

## Setup

### Umami Cloud (Recommended for MVP)

1. Create account at [cloud.umami.is](https://cloud.umami.is)
2. Add website
3. Copy script URL and website ID
4. Add to `.env.local`:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your-website-id
```

### Self-Hosted (Future)

```bash
# Using Docker
docker run -d \
  --name umami \
  -p 3000:3000 \
  -e DATABASE_URL=postgresql://user:pass@db:5432/umami \
  -e HASH_SALT=your-random-salt \
  ghcr.io/umami-software/umami:postgresql-latest
```

## Implementation

### Component: `UmamiAnalytics.tsx`

Located at `src/components/analytics/UmamiAnalytics.tsx`

- Loads script only when env vars present
- Tracks SPA navigation automatically
- Prevents duplicate events
- No credentials in frontend

### Custom Events

Track tool usage with typed events:

```typescript
import { analyticsEvents } from '@/components/analytics/UmamiAnalytics';

// Tool opened
analyticsEvents.toolOpen('image-compressor', 'image', 'en');

// Processing started
analyticsEvents.toolStart('image-compressor', 'image', 'en', 5);

// Processing completed
analyticsEvents.toolComplete('image-compressor', 'image', 'en', true, 5);

// File downloaded
analyticsEvents.fileDownload('image-compressor', 'webp', 'en');

// Language changed
analyticsEvents.languageChange('en', 'es');

// Batch processing
analyticsEvents.imageBatchStart(10, 'shopify-product', 'en');
analyticsEvents.imageBatchComplete(10, 9, 'shopify-product', 'en');

// Preset selected
analyticsEvents.presetSelected('instagram-square', 'image', 'en');

// ZIP downloaded
analyticsEvents.zipDownload('image-studio', 25, 'en');
```

### Event Properties

| Property | Type | Description |
|----------|------|-------------|
| `tool_name` | string | Tool identifier |
| `category` | string | Tool category |
| `language` | string | Current locale |
| `preset_name` | string | Selected preset |
| `file_count_bucket` | string | 1, 2-5, 6-10, 11-25, 26+ |
| `processing_success` | boolean | Success/failure |
| `success_count` | number | Successful files |

## Privacy Compliance

### Data NOT Collected

- ❌ File names or content
- ❌ User input text
- ❌ Passwords or secrets
- ❌ Private URLs
- ❌ Personal identifiers
- ❌ IP addresses (anonymized)

### Data Collected

- ✅ Page views (anonymized)
- ✅ Tool usage counts
- ✅ Language preferences
- ✅ Error rates (aggregated)
- ✅ Performance metrics

## Dashboard Analysis

### Key Metrics to Monitor

1. **Visitors** - Unique visitors over time
2. **Page Views** - Most popular pages
3. **Countries** - Geographic distribution
4. **Referrers** - Traffic sources
5. **Events** - Tool usage patterns

### Tool Performance

Track per-tool metrics:
- Open rate (page views / visitors)
- Start rate (tool_start / tool_open)
- Completion rate (tool_complete / tool_start)
- Download rate (file_download / tool_complete)
- Error rate (failed / total)

### Language Analysis

- Visitor distribution by language
- Tool usage by language
- Conversion by language

## Reports

### Weekly Report Template

```
Week of [DATE]
- Total Visitors: X
- Total Page Views: Y
- Top 5 Tools:
  1. Tool A - Z opens
  2. Tool B - Z opens
- Top Countries: Country A (X%), Country B (Y%)
- Top Referrers: Direct (X%), Google (Y%), ...
- Events: tool_open: X, tool_complete: Y, downloads: Z
- Language Split: EN (X%), ES (Y%)
```

### Monthly Deep Dive

- Cohort analysis (new vs returning)
- Tool funnel analysis
- Geographic opportunities
- Referrer quality assessment

## Troubleshooting

### Events Not Showing

1. Check env vars are set
2. Verify script loads in Network tab
3. Check console for errors
4. Verify Umami dashboard website ID matches

### Duplicate Events

- Component prevents double-tracking
- Uses `data-auto-track="false"`
- Manual `trackView()` on navigation

### Ad Blockers

- Umami Cloud domain may be blocked
- Self-hosted on subdomain recommended
- Consider server-side tracking for critical metrics

## Future Enhancements

- [ ] Server-side event tracking for reliability
- [ ] Custom dashboards per tool
- [ ] Conversion funnel visualization
- [ ] A/B testing integration
- [ ] Export to BigQuery/Data Studio