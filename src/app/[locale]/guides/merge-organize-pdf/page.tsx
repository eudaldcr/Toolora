import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { MergeOrganizePdfGuideClient } from './MergeOrganizePdfGuideClient';

const SITE_NAME = 'ZeroUp';
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.vercel.app';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'guides.pdfMergeOrganize' });

  const title = t('meta_title');
  const description = t('meta_description');

  const canonicalUrl = `${BASE_URL}/${locale}/guides/merge-organize-pdf`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/guides/merge-organize-pdf`,
    es: `${BASE_URL}/es/guides/merge-organize-pdf`,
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
      tags: ['pdf merge', 'pdf organize', 'reorder pages', 'free tool'],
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

export default async function MergeOrganizePdfGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return <MergeOrganizePdfGuideClient locale={locale} />;
}