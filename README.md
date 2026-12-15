# Toolora - Free Online Tools. Simple. Fast.

A privacy-focused platform of free online tools for image processing, PDF manipulation, and productivity. Built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Image Studio** - Professional batch image processing with presets for Shopify, Etsy, Instagram
- **Image Compressor** - Reduce file size while maintaining quality
- **Image to WebP Converter** - Convert to modern WebP format
- **Image Resizer** - Resize with presets for social media and web
- **PDF Merger & Splitter** - Combine and split PDF documents
- **QR Code Generator** - Create QR codes for URLs, WiFi, contacts, calendar events
- **Word Counter** - Count words, characters, reading time
- **JSON Formatter** - Format, validate, and minify JSON
- **Password Generator** - Cryptographically secure passwords
- **Percentage Calculator** - Quick percentage calculations

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Internationalization**: next-intl (English & Spanish)
- **Analytics**: Umami (privacy-friendly)
- **Image Processing**: browser-image-compression (Web Workers)
- **PDF Processing**: pdf-lib (client-side)
- **ZIP Downloads**: JSZip
- **QR Codes**: qrcode
- **Deployment**: Vercel

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/toolora.git
cd toolora

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

## ⚙️ Configuration

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# Umami Analytics (required for analytics)
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your-website-id

# Google AdSense (when approved)
# NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx

# Search Console Verification
# GOOGLE_SITE_VERIFICATION=your-code
# BING_SITE_VERIFICATION=your-code
```

### Adding New Tools

1. Add tool configuration to `src/config/index.ts`
2. Create tool page in `src/app/[locale]/tool-name/page.tsx`
3. Add translations to `src/messages/en.json` and `src/messages/es.json`
4. Update sitemap generation in `src/app/api/sitemap/route.ts`

## 🌐 Internationalization

Supports English (`en`) and Spanish (`es`) out of the box.

- Route structure: `/en/*` and `/es/*`
- Locale detection via middleware
- Translations in `src/messages/`

### Adding a New Language

1. Add locale to `src/config/index.ts`
2. Create translation file in `src/messages/`
3. Update routing in `src/lib/i18n/routing.ts`
4. Add locale to middleware matcher

## 📊 Analytics

Uses Umami Analytics (cloud or self-hosted):

- No cookies
- No personal data tracking
- Anonymized IP addresses
- Custom events for tool usage

### Custom Events Tracked

- `tool_open` - Tool page viewed
- `tool_start` - Processing started
- `tool_complete` - Processing completed
- `file_download` - File downloaded
- `language_change` - Language switched
- `image_batch_start` - Batch processing started
- `image_batch_complete` - Batch processing completed
- `preset_selected` - Preset chosen
- `zip_download` - ZIP file downloaded

## 🔍 SEO

- Dynamic metadata per page
- Open Graph & Twitter cards
- Hreflang for multilingual
- JSON-LD structured data (SoftwareApplication, FAQPage, BreadcrumbList)
- Sitemap.xml at `/sitemap.xml`
- Robots.txt at `/robots.txt`
- Canonical URLs

## 💰 Monetization Ready

- AdSlot component for Google AdSense
- Consent management preparation (GDPR/ePrivacy)
- Affiliate link components
- Premium feature architecture

## 🔒 Privacy & Security

- Client-side processing (files never leave browser)
- Content Security Policy headers
- No tracking cookies
- HTTPS enforcement
- Input validation & sanitization

## 📱 Performance

- Code splitting per tool
- Lazy loading for heavy components
- Web Workers for image processing
- Optimized images (AVIF/WebP)
- Static generation where possible

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://your-umami-domain/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your-production-id
GOOGLE_SITE_VERIFICATION=your-code
BING_SITE_VERIFICATION=your-code
```

## 📁 Project Structure

```
src/
├── app/
│   ├── [locale]/
│   │   ├── page.tsx                 # Homepage
│   │   ├── layout.tsx               # Root layout
│   │   ├── globals.css              # Global styles
│   │   ├── tools/                   # All tools page
│   │   ├── categories/              # Categories page
│   │   ├── image-studio/            # Image Studio
│   │   ├── image-compressor/        # Image Compressor
│   │   ├── image-to-webp/           # WebP Converter
│   │   ├── image-resizer/           # Image Resizer
│   │   ├── pdf-merger/              # PDF Merger
│   │   ├── pdf-splitter/            # PDF Splitter
│   │   ├── qr-code-generator/       # QR Code Generator
│   │   ├── word-counter/            # Word Counter
│   │   ├── json-formatter/          # JSON Formatter
│   │   ├── password-generator/      # Password Generator
│   │   ├── percentage-calculator/   # Percentage Calculator
│   │   ├── about/                   # About page
│   │   ├── contact/                 # Contact page
│   │   ├── privacy/                 # Privacy Policy
│   │   ├── cookies/                 # Cookie Policy
│   │   └── terms/                   # Terms of Service
│   └── api/
│       ├── contact/                 # Contact form API
│       ├── sitemap/                 # Sitemap generation
│       └── robots/                  # Robots.txt generation
├── components/
│   ├── analytics/                   # Umami Analytics
│   ├── layout/                      # Header, Footer
│   ├── navigation/                  # Navigation components
│   ├── seo/                         # SEO components
│   ├── tools/                       # Tool-specific components
│   └── ui/                          # Base UI components
├── config/
│   └── index.ts                     # Site configuration
├── features/                        # Feature-specific logic
├── lib/
│   ├── analytics/                   # Analytics utilities
│   ├── i18n/                        # Internationalization
│   ├── image/                       # Image processing
│   ├── pdf/                         # PDF processing
│   ├── seo/                         # SEO utilities
│   └── utils/                       # General utilities
├── messages/
│   ├── en.json                      # English translations
│   └── es.json                      # Spanish translations
└── types/
    └── index.ts                     # TypeScript types
```

## 📝 Documentation

- [Analytics Setup](ANALYTICS.md)
- [SEO Guide](SEO.md)
- [Monetization](MONETIZATION.md)
- [Deployment](DEPLOYMENT.md)
- [Privacy Checklist](PRIVACY-CHECKLIST.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [next-intl](https://next-intl-docs.vercel.app/)
- [Umami Analytics](https://umami.is/)
- [pdf-lib](https://pdf-lib.js.org/)
- [browser-image-compression](https://github.com/browser-image-compression/browser-image-compression)