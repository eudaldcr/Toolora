import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import HeicToJpgClient from './HeicToJpgClient';
import { getSoftwareApplicationSchema, addJsonLdToMetadata, getBreadcrumbSchema } from '@/lib/seo/schemas';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'heicToJpg' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const canonical = `${BASE_URL}/${locale}/heic-to-jpg`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/heic-to-jpg`,
    es: `${BASE_URL}/es/heic-to-jpg`,
    'x-default': `${BASE_URL}/en/heic-to-jpg`,
  };

  const title = `${await t('title')} - Convert HEIC to JPG Free & Local`;
  const description = await t('description');

  const softwareSchema = getSoftwareApplicationSchema({
    name: await t('title'),
    description: await t('description'),
    category: 'image',
    url: canonical,
    locale,
    features: [
      'Convert HEIC/HEIF to JPG or PNG',
      'Batch convert multiple photos',
      'Adjustable output quality',
      'Preserve EXIF metadata option',
      '100% local - no uploads',
      'Works on Windows, Mac, Linux',
    ],
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'ZeroUp', url: BASE_URL },
    { name: await common('tools'), url: `${BASE_URL}/${locale}/tools` },
    { name: await common('image'), url: `${BASE_URL}/${locale}/tools/image` },
    { name: await t('title'), url: canonical },
  ]);

  const combinedSchema = { '@graph': [softwareSchema, breadcrumbSchema] };

  const metadata: Metadata = {
    title: { default: title, template: '%s | ZeroUp' },
    description,
    keywords: 'heic to jpg, convert heic, heic converter, iphone photos to jpg, batch heic conversion, free online, no uploads',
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

export default async function HeicToJpgPage({ params }: PageProps) {
  return <HeicToJpgClient />;
}