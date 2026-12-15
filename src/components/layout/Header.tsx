'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Globe, Search, LayoutDashboard, ChevronDown, Command } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { routing, type Locale } from '@/lib/i18n/routing';
import { useTranslations } from 'next-intl';
import { siteConfig } from '@/config';
import { Link } from '@/lib/i18n/navigation';

const navigation = [
  { name: 'tools', href: '/tools' },
  { name: 'categories', href: '/categories' },
  { name: 'imageStudio', href: '/image-studio' },
] as const;

export function Header() {
  const t = useTranslations('header');
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  const currentLocale = pathname.split('/')[1] as Locale;
  const locales = routing.locales;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/${currentLocale}/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const changeLanguage = (locale: Locale) => {
    const pathParts = pathname.split('/');
    pathParts[1] = locale;
    router.push(pathParts.join('/'));
    setLanguageMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] w-full h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-full items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2" aria-label={t('logo')}>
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

            <div className="hidden md:flex md:items-center md:gap-6">
              {navigation.map(item => {
                const itemT = t(item.name as keyof typeof t);
                const isActive = pathname === `/${currentLocale}${item.href}` || pathname.startsWith(`/${currentLocale}${item.href}/`);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      text-sm font-medium transition-colors
                      ${isActive ? 'text-brand-600' : 'text-foreground-muted hover:text-foreground'}
                    `}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {itemT}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block relative">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted" aria-hidden="true" />
                <kbd className="hidden xs:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-foreground-muted bg-surface-100 rounded border border-border ml-2">
                  <Command className="h-3 w-3" aria-hidden="true" />
                  K
                </kbd>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-72 pl-10 pr-10 py-2 text-sm bg-surface-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                  aria-label={t('searchPlaceholder')}
                />
              </form>
            </div>

            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 h-9 px-3"
                onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                aria-expanded={languageMenuOpen}
                aria-haspopup="listbox"
                aria-label={t('language')}
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline font-medium">{currentLocale === 'en' ? 'EN' : 'ES'}</span>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </Button>

              {languageMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-[var(--z-dropdown)]"
                    onClick={() => setLanguageMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-36 rounded-lg bg-background border border-border shadow-lg py-1 z-[var(--z-popover)] animate-scale-in">
                    {locales.map(locale => (
                      <button
                        key={locale}
                        onClick={() => changeLanguage(locale)}
                        className={`
                          w-full px-4 py-2 text-left text-sm font-medium transition-colors
                          ${locale === currentLocale ? 'bg-brand-50 text-brand-600' : 'text-foreground hover:bg-surface-50'}
                        `}
                        role="option"
                        aria-selected={locale === currentLocale}
                      >
                        {locale === 'en' ? t('english') : t('spanish')}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link
              href="/image-studio"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors h-9"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>{t('imageStudio')}</span>
            </Link>

            <button
              className="md:hidden p-2 rounded-lg text-foreground-muted hover:bg-surface-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-border animate-slide-down">
            <div className="flex flex-col gap-2 mb-4">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2 text-sm bg-surface-50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  aria-label={t('searchPlaceholder')}
                />
              </form>
              {navigation.map(item => {
                const itemT = t(item.name as keyof typeof t);
                const isActive = pathname === `/${currentLocale}${item.href}` || pathname.startsWith(`/${currentLocale}${item.href}/`);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-medium transition-colors
                      ${isActive ? 'bg-brand-50 text-brand-600' : 'text-foreground-muted hover:bg-surface-50'}
                    `}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {itemT}
                  </Link>
                );
              })}
              <Link
                href="/image-studio"
                className="px-3 py-2 rounded-lg text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors text-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4 inline mr-2" aria-hidden="true" />
                {t('imageStudio')}
              </Link>
            </div>
            <div className="pt-4 border-t border-border">
              <label className="block text-sm font-medium text-foreground mb-2">{t('language')}</label>
              <div className="flex gap-2">
                {locales.map(locale => (
                  <button
                    key={locale}
                    onClick={() => changeLanguage(locale)}
                    className={`
                      flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                      ${locale === currentLocale ? 'bg-brand-600 text-white' : 'bg-surface-100 text-foreground hover:bg-surface-200'}
                    `}
                    aria-pressed={locale === currentLocale}
                  >
                    {locale === 'en' ? t('english') : t('spanish')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}