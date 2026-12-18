import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ImageCompressorClient from './ImageCompressorClient';
import { getSoftwareApplicationSchema, addJsonLdToMetadata, getBreadcrumbSchema } from '@/lib/seo/schemas';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'imageCompressor' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const canonical = `${BASE_URL}/${locale}/image-compressor`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/image-compressor`,
    es: `${BASE_URL}/es/image-compressor`,
    'x-default': `${BASE_URL}/en/image-compressor`,
  };

  const title = `${await t('title')} - Free Online Image Compression`;
  const description = await t('description');

  // JSON-LD Schema for SoftwareApplication
  const softwareSchema = getSoftwareApplicationSchema({
    name: await t('title'),
    description: await t('description'),
    category: 'image',
    url: canonical,
    locale,
    features: [
      'Adjustable quality slider (10-100%)',
      'Real-time size comparison',
      'Batch compression support',
      'Preserves metadata optionally',
      'Download individually or as ZIP',
      '100% local processing - no uploads',
    ],
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'ZeroUp', url: BASE_URL },
    { name: await common('tools'), url: `${BASE_URL}/${locale}/tools` },
    { name: await common('image'), url: `${BASE_URL}/${locale}/tools/image` },
    { name: await t('title'), url: canonical },
  ]);

  const combinedSchema = {
    '@graph': [softwareSchema, breadcrumbSchema],
  };

  const metadata: Metadata = {
    title: { default: title, template: '%s | ZeroUp' },
    description,
    keywords: 'image compressor, compress images, reduce image size, batch image compression, free online tool, no uploads, local processing',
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

export default async function ImageCompressorPage({ params }: PageProps) {
  return <ImageCompressorClient />;
}