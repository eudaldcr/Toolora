'use client';

import { GitBranch, X, Mail, Send, Link as LinkIcon } from 'lucide-react';
import { routing, type Locale } from '@/lib/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { siteConfig, categories, tools } from '@/config';
import { Link } from '@/lib/i18n/navigation';

export function Footer() {
  const t = useTranslations('footer');
  const tRoot = useTranslations();
  const currentLocale = useLocale() as Locale;

  const allCategories = [
    { id: 'image', label: 'image' },
    { id: 'pdf', label: 'pdf' },
    { id: 'text', label: 'text' },
    { id: 'developer', label: 'developer' },
    { id: 'calculators', label: 'calculators' },
    { id: 'productivity', label: 'productivity' },
    { id: 'video', label: 'video' },
    { id: 'ocr', label: 'ocr' },
  ];

  const footerTools = [
    { id: 'image-compressor', label: 'imageCompressor' },
    { id: 'image-to-webp', label: 'imageToWebp' },
    { id: 'image-resizer', label: 'imageResizer' },
    { id: 'bulk-image-converter', label: 'bulkImageConverter' },
    { id: 'image-studio', label: 'imageStudio' },
    { id: 'pdf-merger', label: 'pdfMerger' },
    { id: 'pdf-splitter', label: 'pdfSplitter' },
    { id: 'pdf-to-word', label: 'pdfToWord' },
    { id: 'word-to-pdf', label: 'wordToPdf' },
    { id: 'video-to-link', label: 'videoToLink' },
    { id: 'video-to-mp3', label: 'videoToMp3' },
    { id: 'image-ocr', label: 'imageOcr' },
    { id: 'word-counter', label: 'wordCounter' },
    { id: 'json-formatter', label: 'jsonFormatter' },
    { id: 'qr-code-generator', label: 'qrCodeGenerator' },
    { id: 'password-generator', label: 'passwordGenerator' },
    { id: 'percentage-calculator', label: 'percentageCalculator' },
  ];

  return (
    <footer className="bg-slate-900/80 border-t border-slate-800" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="xl:grid xl:grid-cols-4 xl:gap-8">
          <div className="space-y-8 xl:col-span-1">
            <Link href="/" className="flex items-center gap-2" aria-label={siteConfig.name}>
              <svg
                className="h-8 w-8 text-brand-600"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
              >
                <rect width="32" height="32" rx="8" fill="currentColor" />
                <path
                  d="M8 16L14 22L24 10"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-bold text-xl text-foreground">{siteConfig.name}</span>
            </Link>
            <p className="text-foreground-muted text-sm leading-relaxed max-w-xs">
              {t('tagline')}
            </p>
            <p className="text-foreground-muted text-sm">{t('madeWith')}</p>
            <div className="flex gap-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-foreground-muted hover:text-brand-600 transition-colors" aria-label="GitHub">
                <GitBranch className="h-5 w-5" />
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="text-foreground-muted hover:text-brand-600 transition-colors" aria-label="X">
                <Send className="h-5 w-5" />
              </a>
              <a href="mailto:hello@toolora.com" className="text-foreground-muted hover:text-brand-600 transition-colors" aria-label="Email">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-8 xl:col-span-3 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('product')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/tools" className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('tools')}</Link></li>
                  <li><Link href="/image-studio" className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('imageStudio')}</Link></li>
                  <li><Link href="/categories" className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('categories')}</Link></li>
                  <li><Link href="/search" className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('search') || 'Search'}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('categories')}</h3>
                <ul className="mt-4 space-y-3">
                  {allCategories.map(cat => (
                    <li key={cat.id}>
                      <Link
                        href={`/tools/${cat.id}` as `/tools/image` | `/tools/pdf` | `/tools/text` | `/tools/developer` | `/tools/calculators` | `/tools/productivity` | `/tools/video` | `/tools/ocr`}
                        className="text-sm text-foreground-muted hover:text-brand-600 transition-colors capitalize"
                      >
                        {tRoot(`categories.${cat.id}.title`) || cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:grid md:grid-cols-3 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('popularTools') || 'Popular Tools'}</h3>
                <ul className="mt-4 space-y-3">
                  {footerTools.slice(0, 6).map(tool => (
                    <li key={tool.id}>
                      <Link
                        href={`/${tool.id}` as `/image-compressor` | `/image-to-webp` | `/image-resizer` | `/bulk-image-converter` | `/image-studio` | `/pdf-merger` | `/pdf-splitter` | `/pdf-to-word` | `/word-to-pdf` | `/video-to-link` | `/video-to-mp3` | `/image-ocr` | `/word-counter` | `/json-formatter` | `/qr-code-generator` | `/password-generator` | `/percentage-calculator`}
                        className="text-sm text-foreground-muted hover:text-brand-600 transition-colors"
                      >
                        {tRoot(`${tool.label}.title`) || tool.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{' '}</h3>
                <ul className="mt-4 space-y-3">
                  {footerTools.slice(6, 12).map(tool => (
                    <li key={tool.id}>
                      <Link
                        href={`/${tool.id}` as `/image-compressor` | `/image-to-webp` | `/image-resizer` | `/bulk-image-converter` | `/image-studio` | `/pdf-merger` | `/pdf-splitter` | `/pdf-to-word` | `/word-to-pdf` | `/video-to-link` | `/video-to-mp3` | `/image-ocr` | `/word-counter` | `/json-formatter` | `/qr-code-generator` | `/password-generator` | `/percentage-calculator`}
                        className="text-sm text-foreground-muted hover:text-brand-600 transition-colors"
                      >
                        {tRoot(`${tool.label}.title`) || tool.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{' '}</h3>
                <ul className="mt-4 space-y-3">
                  {footerTools.slice(12).map(tool => (
                    <li key={tool.id}>
                      <Link
                        href={`/${tool.id}` as `/image-compressor` | `/image-to-webp` | `/image-resizer` | `/bulk-image-converter` | `/image-studio` | `/pdf-merger` | `/pdf-splitter` | `/pdf-to-word` | `/word-to-pdf` | `/video-to-link` | `/video-to-mp3` | `/image-ocr` | `/word-counter` | `/json-formatter` | `/qr-code-generator` | `/password-generator` | `/percentage-calculator`}
                        className="text-sm text-foreground-muted hover:text-brand-600 transition-colors"
                      >
                        {tRoot(`${tool.label}.title`) || tool.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-center md:text-left text-sm text-foreground-muted">{t('copyright')}</p>
            <div className="flex items-center gap-6 text-sm text-foreground-muted">
              <Link href="/privacy" className="hover:text-brand-600 transition-colors">{t('privacy')}</Link>
              <Link href="/cookies" className="hover:text-brand-600 transition-colors">{t('cookies')}</Link>
              <Link href="/terms" className="hover:text-brand-600 transition-colors">{t('terms')}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}