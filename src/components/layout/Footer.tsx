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
    { id: 'image', label: 'image', routeKey: '/tools/image' },
    { id: 'pdf', label: 'pdf', routeKey: '/tools/pdf' },
    { id: 'text', label: 'text', routeKey: '/tools/text' },
    { id: 'developer', label: 'developer', routeKey: '/tools/developer' },
    { id: 'calculators', label: 'calculators', routeKey: '/tools/calculators' },
    { id: 'productivity', label: 'productivity', routeKey: '/tools/productivity' },
    { id: 'video', label: 'video', routeKey: '/tools/video' },
    { id: 'ocr', label: 'ocr', routeKey: '/tools/ocr' },
  ];

  const footerTools = [
    { id: 'image-compressor', label: 'imageCompressor', routeKey: '/image-compressor' },
    { id: 'image-to-webp', label: 'imageToWebp', routeKey: '/image-to-webp' },
    { id: 'image-resizer', label: 'imageResizer', routeKey: '/image-resizer' },
    { id: 'bulk-image-converter', label: 'bulkImageConverter', routeKey: '/bulk-image-converter' },
    { id: 'image-studio', label: 'imageStudio', routeKey: '/image-studio' },
    { id: 'pdf-merger', label: 'pdfMerger', routeKey: '/pdf-merger' },
    { id: 'pdf-splitter', label: 'pdfSplitter', routeKey: '/pdf-splitter' },
    { id: 'pdf-to-word', label: 'pdfToWord', routeKey: '/pdf-to-word' },
    { id: 'word-to-pdf', label: 'wordToPdf', routeKey: '/word-to-pdf' },
    { id: 'video-to-link', label: 'videoToLink', routeKey: '/video-to-link' },
    { id: 'video-to-mp3', label: 'videoToMp3', routeKey: '/video-to-mp3' },
    { id: 'image-ocr', label: 'imageOcr', routeKey: '/image-ocr' },
    { id: 'word-counter', label: 'wordCounter', routeKey: '/word-counter' },
    { id: 'json-formatter', label: 'jsonFormatter', routeKey: '/json-formatter' },
    { id: 'qr-code-generator', label: 'qrCodeGenerator', routeKey: '/qr-code-generator' },
    { id: 'password-generator', label: 'passwordGenerator', routeKey: '/password-generator' },
    { id: 'percentage-calculator', label: 'percentageCalculator', routeKey: '/percentage-calculator' },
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
              <a href="mailto:hello@zeroup.com" className="text-foreground-muted hover:text-brand-600 transition-colors" aria-label="Email">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-8 xl:col-span-3 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('product')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href={"/tools" as any} className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('tools')}</Link></li>
                  <li><Link href={"/image-studio" as any} className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('imageStudio')}</Link></li>
                  <li><Link href={"/categories" as any} className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('categories')}</Link></li>
                  <li><Link href={"/search" as any} className="text-sm text-foreground-muted hover:text-brand-600 transition-colors">{t('search') || 'Search'}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('categories')}</h3>
                <ul className="mt-4 space-y-3">
                  {allCategories.map(cat => (
                    <li key={cat.id}>
                      <Link
                        href={cat.routeKey as any}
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
                        href={tool.routeKey as any}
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
                        href={tool.routeKey as any}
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
                        href={tool.routeKey as any}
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
              <Link href={"/privacy" as any} className="hover:text-brand-600 transition-colors">{t('privacy')}</Link>
              <Link href={"/cookies" as any} className="hover:text-brand-600 transition-colors">{t('cookies')}</Link>
              <Link href={"/terms" as any} className="hover:text-brand-600 transition-colors">{t('terms')}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}