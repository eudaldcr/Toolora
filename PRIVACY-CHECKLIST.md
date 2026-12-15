# Privacy Compliance Checklist

## Overview

This checklist ensures Toolora complies with GDPR, ePrivacy, CCPA/CPRA, and other privacy regulations.

## Legal Basis

### GDPR (EU)

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Lawful basis for processing | ✅ | Legitimate interest (analytics), Consent (ads) |
| Data minimization | ✅ | Only necessary data collected |
| Purpose limitation | ✅ | Clear purposes per tool |
| Storage limitation | ✅ | No personal data stored |
| Integrity & confidentiality | ✅ | HTTPS, local processing |
| Accountability | ✅ | Documentation, policies |

### ePrivacy Directive (EU)

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Cookie consent | ✅ | No non-essential cookies |
| Communication confidentiality | ✅ | No message interception |
| Traffic data | ✅ | Only analytics (anonymized) |
| Location data | ✅ | Not collected |

### CCPA/CPRA (California)

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Right to know | ✅ | Privacy policy discloses all |
| Right to delete | ✅ | No personal data to delete |
| Right to opt-out | ✅ | No sale of personal info |
| Right to non-discrimination | ✅ | Equal service |
| Do Not Sell link | ✅ | Not applicable (no sale) |

## Data Inventory

### Personal Data Collected

| Data Type | Source | Purpose | Legal Basis | Retention |
|-----------|--------|---------|-------------|-----------|
| IP Address (anonymized) | Umami | Analytics | Legitimate Interest | 30 days |
| Language Preference | Browser | Localization | Legitimate Interest | Session |
| Consent State | User | Compliance | Legal Obligation | 1 year |

### Special Category Data

❌ **None collected**

### Children's Data

❌ **Not targeted at children under 16**

## Technical Measures

### Data Processing

- [x] **Local Processing**: Image, PDF, text tools process in browser
- [x] **No Server Upload**: Files never sent to backend (except contact form)
- [x] **Memory Cleanup**: Object URLs revoked after use
- [x] **No Persistence**: No localStorage/IndexedDB for personal data

### Encryption

- [x] **TLS 1.2+**: Enforced via Vercel/Cloudflare
- [x] **HSTS**: Enabled via headers
- [x] **Certificate**: Valid, auto-renewed

### Access Control

- [x] **No Authentication**: No user accounts
- [x] **No Admin Panel**: No backend access to user data
- [x] **API Protection**: Contact form rate-limited

## Organizational Measures

### Documentation

- [x] Privacy Policy (`/privacy`)
- [x] Cookie Policy (`/cookies`)
- [x] Terms of Service (`/terms`)
- [x] This Checklist
- [x] Data Processing Records (internal)

### Training

- [ ] Team trained on privacy basics
- [ ] Incident response procedure documented
- [ ] Regular privacy reviews scheduled

### Vendor Management

| Vendor | Purpose | DPA Status | Location |
|--------|---------|------------|----------|
| Vercel | Hosting | Standard Terms | US/EU |
| Cloudflare | DNS/CDN | Standard Terms | US/EU |
| Umami Cloud | Analytics | Standard Terms | EU |
| GitHub | Code Hosting | Standard Terms | US |

## User Rights Implementation

### GDPR Rights

| Right | Implementation |
|-------|----------------|
| Access | No personal data stored; analytics data anonymized |
| Rectification | N/A (no personal data) |
| Erasure | N/A (no personal data); contact for analytics |
| Restriction | N/A |
| Portability | N/A |
| Object | Opt-out via browser settings / contact |
| Automated Decisions | None |

### CCPA Rights

| Right | Implementation |
|-------|----------------|
| Know | Privacy policy discloses all collection |
| Delete | Contact form for analytics data |
| Opt-Out | No sale occurs; Global Privacy Control respected |
| Non-Discrimination | Full functionality without consent |

## Consent Management

### Current State

- **Essential Cookies Only**: Language, consent state
- **No Marketing Cookies**: Not implemented
- **No Analytics Cookies**: Umami cookieless
- **No Third-Party Cookies**: None set

### Future (AdSense)

- [ ] Implement TCF 2.2 CMP
- [ ] Granular consent (analytics, advertising, personalization)
- [ ] Consent logging
- [ ] Easy withdrawal
- [ ] Global Privacy Control (GPC) support

## Data Breach Response

### Detection

- Vercel/Cloudflare security alerts
- Umami anomaly detection
- User reports

### Response Plan

1. **Contain** (0-1 hour): Disable affected systems
2. **Assess** (1-4 hours): Determine scope and data types
3. **Notify** (within 72 hours): Authorities if required
4. **Communicate**: Affected users if high risk
5. **Remediate**: Fix vulnerability
6. **Document**: Incident report

### Contact

- **DPO/Privacy Lead**: privacy@toolora.com
- **Authority**: AEPD (Spain) / relevant EU authority

## Privacy by Design

### Tool Development Checklist

For each new tool:

- [ ] Processes locally by default
- [ ] No unnecessary data collection
- [ ] Clear privacy notice in UI
- [ ] No tracking of file content
- [ ] Error messages don't leak data
- [ ] Memory cleaned after processing
- [ ] No external API calls for processing
- [ ] Tested with privacy tools (e.g., uBlock, Privacy Badger)

### Code Review Requirements

- [ ] No console.log of user data
- [ ] No analytics tracking of file names/content
- [ ] No third-party scripts in tool pages
- [ ] CSP headers allow only necessary domains
- [ ] Dependencies reviewed for privacy issues

## Regular Audits

### Monthly

- [ ] Review analytics dashboard for anomalies
- [ ] Check for new third-party scripts
- [ ] Verify cookie scanner results
- [ ] Update dependency vulnerabilities

### Quarterly

- [ ] Full privacy policy review
- [ ] Vendor DPA review
- [ ] Data flow mapping update
- [ ] Staff training refresh
- [ ] Incident response drill

### Annually

- [ ] DPIA (Data Protection Impact Assessment) if needed
- [ ] Legal compliance audit
- [ ] Penetration testing
- [ ] Policy translation review

## Tools & Resources

### Testing

- [Cookie Scanner](https://www.cookieserve.com/)
- [Privacy Badger](https://privacybadger.org/)
- [uBlock Origin](https://ublockorigin.com/)
- [WebPageTest](https://www.webpagetest.org/) (privacy headers)

### References

- [GDPR Text](https://gdpr.eu/)
- [ePrivacy Directive](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32002L0058)
- [CCPA Text](https://oag.ca.gov/privacy/ccpa)
- [CPRA Text](https://cppa.ca.gov/regulations/)
- [EDPB Guidelines](https://edpb.europa.eu/our-work-tools/general-guidance_en)
- [IAB TCF](https://iabtechlab.com/standards/tcf/)

## Compliance Status

| Regulation | Status | Last Review | Next Review |
|------------|--------|-------------|-------------|
| GDPR | ✅ Compliant | 2025-01-15 | 2025-04-15 |
| ePrivacy | ✅ Compliant | 2025-01-15 | 2025-04-15 |
| CCPA/CPRA | ✅ Compliant | 2025-01-15 | 2025-04-15 |
| UK GDPR | ✅ Compliant | 2025-01-15 | 2025-04-15 |

## Sign-Off

```
Privacy Lead: _________________________ Date: __________
Technical Lead: _______________________ Date: __________
Legal Review: _________________________ Date: __________
```