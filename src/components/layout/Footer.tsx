'use client';

import { GitBranch, X, Mail } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { routing, type Locale } from '@/lib/i18n/routing';
import { useTranslations } from 'next-intl';
import { siteConfig, categories, tools } from '@/config';
import { Link } from '@/lib/i18n/navigation';

export function Footer() {
  const t = useTranslations('footer');
  const pathname = usePathname();
  const currentLocale = (pathname.split('/')[1] as Locale) || routing.defaultLocale;

  return (
    <footer className="bg-surface-50 border-t border-border" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8">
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
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-foreground-muted hover:text-foreground" aria-label="GitHub">
                <GitBranch className="h-5 w-5" />
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="text-foreground-muted hover:text-foreground" aria-label="X">
                <X className="h-5 w-5" />
              </a>
              <a href="mailto:hello@toolora.com" className="text-foreground-muted hover:text-foreground" aria-label="Email">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('product')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/tools" className="text-sm text-foreground-muted hover:text-brand-600">{t('tools')}</Link></li>
                  <li><Link href="/image-studio" className="text-sm text-foreground-muted hover:text-brand-600">{t('imageStudio')}</Link></li>
                  <li><Link href="/categories" className="text-sm text-foreground-muted hover:text-brand-600">{t('categories')}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('company')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/about" className="text-sm text-foreground-muted hover:text-brand-600">{t('about')}</Link></li>
                  <li><Link href="/contact" className="text-sm text-foreground-muted hover:text-brand-600">{t('contact')}</Link></li>
                </ul>
              </div>
            </div>

            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('legal')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/privacy" className="text-sm text-foreground-muted hover:text-brand-600">{t('privacy')}</Link></li>
                  <li><Link href="/cookies" className="text-sm text-foreground-muted hover:text-brand-600">{t('cookies')}</Link></li>
                  <li><Link href="/terms" className="text-sm text-foreground-muted hover:text-brand-600">{t('terms')}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('resources')}</h3>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/blog" className="text-sm text-foreground-muted hover:text-brand-600">{t('blog')}</Link></li>
                  <li><Link href="/help" className="text-sm text-foreground-muted hover:text-brand-600">{t('help')}</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <p className="text-center text-sm text-foreground-muted">{t('copyright')}</p>
        </div>
      </div>
    </footer>
  );
}