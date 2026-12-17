export function generateStaticParams() { return [{ locale: "es" }, { locale: "en" }]; }

import { Metadata } from 'next';
import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import { routing } from '@/lib/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { UmamiAnalytics } from '@/components/analytics/UmamiAnalytics';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://toolora.com'),
  title: {
    default: 'Toolora - Free Online Tools. Simple. Fast.',
    template: '%s | Toolora',
  },
  description: 'Free online tools for image processing, PDF manipulation, and productivity. No registration, no watermarks, privacy-focused.',
  keywords: ['free tools', 'image compressor', 'pdf merger', 'qr code generator', 'json formatter', 'password generator', 'word counter'],
  authors: [{ name: 'Toolora' }],
  creator: 'Toolora',
  publisher: 'Toolora',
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
    locale: 'en_US',
    url: 'https://toolora.com',
    siteName: 'Toolora',
    title: 'Toolora - Free Online Tools. Simple. Fast.',
    description: 'Free online tools for image processing, PDF manipulation, and productivity. No registration, no watermarks, privacy-focused.',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Toolora - Free Online Tools',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Toolora - Free Online Tools',
    description: 'Free online tools for image processing, PDF manipulation, and productivity.',
    images: ['/images/og-image.png'],
  },
  alternates: {
    canonical: 'https://toolora.com',
    languages: {
      en: 'https://toolora.com/en',
      es: 'https://toolora.com/es',
      'x-default': 'https://toolora.com/en',
    },
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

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
    <html lang={routing.defaultLocale} className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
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