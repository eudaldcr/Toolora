import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import PdfMergerClient from './PdfMergerClient';
import { getSoftwareApplicationSchema, addJsonLdToMetadata, getBreadcrumbSchema } from '@/lib/seo/schemas';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pdfMerger' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const canonical = `${BASE_URL}/${locale}/pdf-merger`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/pdf-merger`,
    es: `${BASE_URL}/es/pdf-merger`,
    'x-default': `${BASE_URL}/en/pdf-merger`,
  };

  const title = `${await t('title')} - Merge PDFs Locally & Free`;
  const description = await t('description');

  const softwareSchema = getSoftwareApplicationSchema({
    name: await t('title'),
    description: await t('description'),
    category: 'pdf',
    url: canonical,
    locale,
    features: [
      'Drag to reorder files',
      'Page-level reordering',
      'Remove specific pages',
      'Merge up to 50 PDFs',
      'No file size limit',
      '100% local processing - no uploads',
    ],
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'ZeroUp', url: BASE_URL },
    { name: await common('tools'), url: `${BASE_URL}/${locale}/tools` },
    { name: await common('pdf'), url: `${BASE_URL}/${locale}/tools/pdf` },
    { name: await t('title'), url: canonical },
  ]);

  const combinedSchema = { '@graph': [softwareSchema, breadcrumbSchema] };

  const metadata: Metadata = {
    title: { default: title, template: '%s | ZeroUp' },
    description,
    keywords: 'pdf merger, merge pdfs, combine pdf files, merge pdf online free, local processing, no uploads',
    authors: [{ name: 'ZeroUp' }],
    creator: 'ZeroUp',
    publisher: 'ZeroUp',
    robots: { index: true, follow: true },
    alternates: { canonical, languages: alternates },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      siteName: 'ZeroUp',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      images: [{ url: `${BASE_URL}/images/og-image.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${BASE_URL}/images/og-image.png`],
    },
  };

  return addJsonLdToMetadata(metadata, combinedSchema);
}

export default async function PdfMergerPage({ params }: PageProps) {
  const { locale } = await params;
  return <PdfMergerClient locale={locale} />;
}