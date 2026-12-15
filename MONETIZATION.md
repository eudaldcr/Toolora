# Monetization Documentation

## Overview

Toolora's monetization strategy follows a user-first approach: free tools, privacy-respecting, with non-intrusive revenue streams.

## Revenue Streams

### 1. Google AdSense (Primary - MVP)

**Status**: Preparation phase (activate after traffic threshold)

**Implementation**:
- AdSlot component ready at `src/components/ads/AdSlot.tsx`
- Reserved placements in layouts
- Consent management integration
- Auto ads disabled (manual placement control)

**Placements**:
| Location | Component | Priority |
|----------|-----------|----------|
| Below header | `AdSlot` (home) | High |
| Between content sections | `AdSlot` (tool pages) | Medium |
| Tool page footer | `AdSlot` (tool pages) | Medium |
| Category pages | `AdSlot` (sidebar) | Low |

**Requirements for Approval**:
- ✅ Quality content (functional tools)
- ✅ Privacy policy
- ✅ Terms of service
- ✅ Contact page
- ⏳ Sufficient traffic (~100+ daily visitors)
- ⏳ Domain age (3+ months recommended)

**Configuration** (when approved):
```env
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
ADSENSE_SLOT_HOME_HEADER=1234567890
ADSENSE_SLOT_TOOL_SIDEBAR=1234567890
ADSENSE_SLOT_TOOL_FOOTER=1234567890
```

### 2. Affiliate Marketing (Secondary)

**Status**: Component preparation

**Implementation**:
- AffiliateLink component at `src/components/ads/AffiliateLink.tsx`
- Disclosure badges
- Relevance-based recommendations
- No tracking cookies

**Categories**:
- Web hosting (for web tool users)
- Design software (for image tool users)
- E-commerce platforms (for Shopify/Etsy preset users)
- Productivity tools (for QR/Word counter users)

**Disclosure**:
```tsx
<AffiliateLink
  href="https://example.com/ref=toolora"
  label="Recommended Hosting"
  description="Fast hosting for optimized images"
/>
```

### 3. Premium Features (Future - v2+)

**Architecture**: Feature flags in `src/config/premium.ts`

**Potential Premium Features**:
| Feature | Free Limit | Premium |
|---------|------------|---------|
| Batch size | 50 files | 500 files |
| File size | 50MB | 500MB |
| Presets | 7 built-in | Custom + 50+ |
| Workflows | None | Save/load |
| API access | None | REST API |
| Priority processing | Queue | Dedicated |
| Advanced formats | WebP/JPEG/PNG | AVIF, HEIC, etc. |

**Payment** (when implemented):
- Stripe for subscriptions
- Paddle for global tax compliance
- Webhook for entitlement management

## Ad Placement Guidelines

### User Experience Rules

1. **Never** above tool controls
2. **Never** between file selection and processing
3. **Never** covering results
4. **Never** auto-playing video/audio
5. **Always** labeled "Advertisement" or "Sponsored"
6. **Maximum** 3 ads per page
7. **Minimum** 500px content between ads

### Responsive Behavior

- Mobile: 1-2 ads max
- Tablet: 2-3 ads max
- Desktop: 3 ads max
- Hide on screens < 320px

### Consent Management

Using TCF 2.2 compatible CMP (when ads activated):

```typescript
// Pseudocode
const { hasConsent } = useAdConsent();

if (hasConsent('advertising')) {
  <AdSlot slotName="tool-footer" />;
}
```

## Revenue Projections

### Conservative Estimates (Monthly)

| Metric | Month 3 | Month 6 | Month 12 |
|--------|---------|---------|----------|
| Daily Visitors | 500 | 2,000 | 10,000 |
| Page Views | 1,500 | 6,000 | 30,000 |
| AdSense RPM | $1.50 | $2.00 | $2.50 |
| **Monthly Revenue** | **$67** | **$360** | **$2,250** |
| Affiliate | $0 | $50 | $500 |
| **Total** | **$67** | **$410** | **$2,750** |

### Growth Levers

1. **SEO Content** - Target long-tail keywords
2. **Tool Expansion** - More tools = more pages = more impressions
3. **International** - Spanish traffic monetization
4. **Email Capture** - Newsletter for return visitors
5. **Premium Upsell** - Convert power users

## Legal & Compliance

### ads.txt

Create at `/public/ads.txt` when AdSense approved:

```
google.com, pub-xxxxxxxxxxxxxxxx, DIRECT, f08c47fec0942fa0
```

### sellers.json

Ensure seller information is transparent in AdSense dashboard.

### GDPR/ePrivacy

- Consent before personalized ads
- Legitimate interest for non-personalized
- Easy withdrawal mechanism
- Record of consent

### CCPA/CPRA

- "Do Not Sell" link
- Opt-out mechanism
- Data deletion rights

## Implementation Checklist

### Pre-AdSense

- [ ] Privacy Policy published
- [ ] Terms of Service published
- [ ] Cookie Policy published
- [ ] Contact page functional
- [ ] 10+ quality tool pages
- [ ] Sufficient content per page
- [ ] No placeholder content
- [ ] Fast loading speeds
- [ ] Mobile-friendly
- [ ] HTTPS everywhere

### AdSense Application

- [ ] Submit application
- [ ] Wait for review (1-4 weeks)
- [ ] Implement ad code on approval
- [ ] Test ad rendering
- [ ] Configure auto-ads OFF
- [ ] Set up ad units manually

### Post-Approval

- [ ] Add ads.txt
- [ ] Configure CMP
- [ ] Test consent flow
- [ ] Monitor policy compliance
- [ ] Optimize placements monthly
- [ ] Track RPM by placement

## Analytics for Monetization

### Key Metrics

| Metric | Target |
|--------|--------|
| Ad Viewability | >70% |
| CTR | 0.5-1.5% |
| RPM | $1.50-3.00 |
| Revenue per 1k sessions | $2-5 |
| Affiliate Conversion | 1-3% |

### Reports

Monthly revenue report:
```
Month: [Month]
Sessions: X
Pageviews: Y
Ad Impressions: Z
Ad Clicks: A
CTR: B%
Revenue: $C
RPM: $D
Affiliate Revenue: $E
Total: $F
Top Pages by Revenue:
1. Page A - $X
2. Page B - $Y
```

## Future Considerations

### Direct Ad Sales

When traffic > 100k/month:
- Sell directly to SaaS companies
- Higher CPM than AdSense
- More control over placements

### Sponsored Content

- Tool-specific tutorials
- "Powered by" integrations
- Clear sponsorship disclosure

### Data Products (Anonymous)

- Aggregated usage trends
- Industry benchmarks
- Privacy-first, opt-in only

## Resources

- [AdSense Policies](https://support.google.com/adsense/answer/48182)
- [Better Ads Standards](https://www.betterads.org/standards/)
- [TCF 2.0 Spec](https://github.com/InteractiveAdvertisingBureau/GDPR-Transparency-and-Consent-Framework)
- [IAB Vendor List](https://vendor-list.consensu.org/v2/vendor-list.json)