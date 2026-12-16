import { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { JSONFormatterClient } from './JSONFormatterClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: `JSON Formatter - ${t('defaultTitle')}`,
    description: 'Format, validate, and beautify JSON online. Syntax highlighting, error detection, minify, and download as .json file.',
    alternates: {
      canonical: `https://toolora.com/${locale}/json-formatter`,
      languages: {
        en: 'https://toolora.com/en/json-formatter',
        es: 'https://toolora.com/es/formatear-json',
        'x-default': 'https://toolora.com/en/json-formatter',
      },
    },
  };
}

export default async function JSONFormatterPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-pulse text-gray-400">Loading JSON Formatter...</div></div>}>
      <JSONFormatterClient locale={locale} />
    </Suspense>
  );
}