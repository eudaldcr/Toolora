import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CompressPdfGuideClient } from './CompressPdfGuideClient';

const SITE_NAME = 'ZeroUp';
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.vercel.app';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'guides.pdfCompress' });

  const title = t('meta_title');
  const description = t('meta_description');

  const canonicalUrl = `${BASE_URL}/${locale}/guides/compress-pdf`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/guides/compress-pdf`,
    es: `${BASE_URL}/es/guides/compress-pdf`,
  };

  return {
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    keywords: t('meta_keywords').split(', '),
    authors: [{ name: 'ZeroUp' }],
    creator: 'ZeroUp',
    publisher: 'ZeroUp',
    robots: { index: true, follow: true },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale,
      alternateLocale: locale === 'en' ? 'es' : 'en',
      tags: ['pdf compression', 'local processing', 'privacy', 'free tool'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: alternates,
    },
    other: {
      'article:published_time': '2025-01-15T00:00:00Z',
      'article:modified_time': '2025-01-15T00:00:00Z',
    },
  };
}

export default async function CompressPdfGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return <CompressPdfGuideClient locale={locale} />;
}