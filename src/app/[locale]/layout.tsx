export function generateStaticParams() { return [{ locale: "es" }, { locale: "en" }]; }

import { Metadata } from 'next';
import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import { routing } from '@/lib/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { UmamiAnalytics } from '@/components/analytics/UmamiAnalytics';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'common' });
  const siteName = 'ZeroUp';
  const canonicalUrl = `${BASE_URL}/${locale}`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en`,
    es: `${BASE_URL}/es`,
    'x-default': `${BASE_URL}/en`,
  };

  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: `${siteName} - ${await t('siteTagline')}`,
      template: `%s | ${siteName}`,
    },
    description: await t('siteDescription'),
    keywords: await t('siteKeywords'),
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      url: canonicalUrl,
      siteName,
      title: `${siteName} - ${await t('siteTagline')}`,
      description: await t('siteDescription'),
      images: [
        {
          url: '/images/og-image.png',
          width: 1200,
          height: 630,
          alt: `${siteName} - ${await t('siteTagline')}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${siteName} - ${await t('siteTagline')}`,
      description: await t('siteDescription'),
      images: ['/images/og-image.png'],
    },
    alternates: {
      canonical: canonicalUrl,
      languages: alternates,
    },
    verification: {
      google: 'google-site-verification-code',
    },
    other: {
      'script:ld+json': JSON.stringify(getOrganizationSchema(siteName, BASE_URL, locale)),
    },
  };
}

function getOrganizationSchema(name: string, url: string, locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    logo: `${url}/images/logo.png`,
    sameAs: [
      'https://github.com/eudaldcr/Toolora',
      'https://twitter.com/zeroup',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '',
      contactType: 'customer service',
      availableLanguage: locale === 'es' ? 'Spanish' : 'English',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  const messages = await getMessages({ locale: resolvedParams.locale });

  return (
    <html lang={resolvedParams.locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(getOrganizationSchema('ZeroUp', BASE_URL, resolvedParams.locale)) }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased flex flex-col bg-slate-950 text-slate-100">
        <Suspense fallback={null}>
          <UmamiAnalytics />
        </Suspense>
        <Suspense fallback={<header className="h-16 bg-background/95 backdrop-blur-sm border-b border-border" />}>
          <NextIntlClientProvider messages={messages}>
            <Header />
          </NextIntlClientProvider>
        </Suspense>
        <Suspense fallback={<main className="flex-1 min-h-[calc(100vh-200px)] flex items-center justify-center"><div className="animate-pulse text-foreground-muted">Loading...</div></main>}>
          <NextIntlClientProvider messages={messages}>
            <main className="flex-1">{children}</main>
          </NextIntlClientProvider>
        </Suspense>
        <Suspense fallback={<footer className="bg-surface-50 border-t border-border h-20" />}>
          <NextIntlClientProvider messages={messages}>
            <Footer />
          </NextIntlClientProvider>
        </Suspense>
      </body>
    </html>
  );
}