# Deployment Documentation

## Overview

Toolora is designed for deployment on **Vercel** with **Cloudflare** for DNS.

## Vercel Deployment

### Prerequisites

- GitHub/GitLab/Bitbucket repository
- Vercel account
- Domain (optional, can use `.vercel.app`)

### Automatic Deployment

1. Push code to GitHub
2. Import project in Vercel:
   - Framework: Next.js (auto-detected)
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`
3. Add Environment Variables
4. Deploy

### Environment Variables (Production)

```env
# Required
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your-production-id

# Optional (when ready)
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
ADSENSE_SLOT_HOME_HEADER=1234567890
ADSENSE_SLOT_TOOL_SIDEBAR=1234567890
ADSENSE_SLOT_TOOL_FOOTER=1234567890

# Search Console
GOOGLE_SITE_VERIFICATION=your-code
BING_SITE_VERIFICATION=your-code
```

### Build Configuration

`vercel.json` (optional, for advanced config):

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

### Preview Deployments

- Every push to main = production
- Every PR = preview deployment
- Preview URLs: `toolora-git-branch-username.vercel.app`

## Domain Configuration

### Cloudflare DNS (Recommended)

1. Add domain to Cloudflare
2. Change nameservers at registrar
3. Add DNS records:

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | @ | cname.vercel-dns.com | Proxied |
| CNAME | www | cname.vercel-dns.com | Proxied |

4. In Vercel: Settings → Domains → Add `toolora.com` and `www.toolora.com`
5. Vercel auto-configures SSL

### Cloudflare Settings

**SSL/TLS**: Full (Strict)
**Always Use HTTPS**: On
**Automatic HTTPS Rewrites**: On
**Minify**: CSS, JS, HTML
**Brotli**: On
**Early Hints**: On

**Page Rules** (optional):
- `toolora.com/api/*` → Cache Level: Bypass
- `toolora.com/*` → Cache Level: Standard

## CI/CD Pipeline

### GitHub Actions (Optional)

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
```

### Quality Gates

Required checks before merge:
- [ ] TypeScript compiles (`npm run type-check`)
- [ ] ESLint passes (`npm run lint`)
- [ ] Build succeeds (`npm run build`)
- [ ] Tests pass (when added)

## Performance Optimization

### Build Optimizations

```javascript
// next.config.js
module.exports = {
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};
```

### Edge Functions

For API routes needing low latency:

```typescript
// src/app/api/contact/route.ts
export const runtime = 'edge';
```

### Caching Strategy

| Route | Cache |
|-------|-------|
| Static pages | Statically generated |
| Tool pages | ISR (60s revalidate) |
| API routes | No cache |
| Assets | 1 year immutable |

## Monitoring & Alerting

### Vercel Analytics

Enable in Vercel dashboard:
- Web Vitals
- Function execution
- Bandwidth usage

### External Monitoring

**Uptime**: UptimeRobot / Better Uptime
- Check `/` every 5 minutes
- Alert on 5xx or timeout > 10s

**Performance**: Vercel Speed Insights / PageSpeed CI

**Errors**: Sentry (when configured)

## Rollback Procedure

### Automatic Rollback

Vercel auto-rollbacks on:
- Build failures
- Runtime errors in production

### Manual Rollback

1. Go to Vercel Dashboard → Deployments
2. Find last working deployment
3. Click "..." → "Promote to Production"

### Database Rollback

N/A (no database in MVP)

## Security Checklist

### Pre-Deployment

- [ ] No secrets in code (check with `git secrets` or `trufflehog`)
- [ ] Environment variables set in Vercel (not in repo)
- [ ] Security headers configured
- [ ] CSP policy tested
- [ ] Dependencies audited (`npm audit`)

### Post-Deployment

- [ ] SSL certificate valid
- [ ] Security headers present
- [ ] No mixed content warnings
- [ ] Forms submit correctly
- [ ] Analytics tracking works
- [ ] Sitemap accessible
- [ ] Robots.txt accessible

## Scaling Considerations

### Current Limits (Vercel Hobby/Pro)

| Resource | Hobby | Pro |
|----------|-------|-----|
| Bandwidth | 100 GB | 1 TB |
| Function Executions | 100k | 1M |
| Function Duration | 10s | 60s |
| Edge Functions | 500 | 5000 |

### When to Upgrade

- Bandwidth > 80 GB/month
- Function executions > 80k/month
- Need longer function duration
- Need more regions

### Future Architecture

When traffic exceeds single-region capacity:
1. Enable Vercel Edge Middleware for geo-routing
2. Add CDN for static assets (Cloudflare R2 / AWS S3)
3. Consider database for user features
4. Implement request queuing for heavy processing

## Troubleshooting

### Build Failures

```bash
# Local debug
npm run build

# Common issues:
# - TypeScript errors → run `npm run type-check`
# - Missing env vars → check Vercel settings
# - Memory limit → increase Node memory: NODE_OPTIONS="--max-old-space-size=4096"
```

### Runtime Errors

1. Check Vercel Function Logs
2. Check Browser Console
3. Verify env vars in production
4. Test API routes directly

### Performance Issues

1. Enable Vercel Speed Insights
2. Run Lighthouse CI
3. Check bundle size: `npm run build && npx @next/bundle-analyzer`
4. Optimize heavy components

## Maintenance

### Weekly

- [ ] Check deployment status
- [ ] Review error logs
- [ ] Monitor analytics

### Monthly

- [ ] Update dependencies (`npm update`)
- [ ] Run security audit (`npm audit`)
- [ ] Review Core Web Vitals
- [ ] Check search console
- [ ] Review costs

### Quarterly

- [ ] Major dependency updates
- [ ] Performance audit
- [ ] Security review
- [ ] Content audit
- [ ] Backup verification (if DB added)