import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import VideoToMp3Client from './VideoToMp3Client';
import { getSoftwareApplicationSchema, addJsonLdToMetadata, getBreadcrumbSchema } from '@/lib/seo/schemas';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'videoToMp3' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const canonical = `${BASE_URL}/${locale}/video-to-mp3`;
  const alternates: Record<string, string> = {
    en: `${BASE_URL}/en/video-to-mp3`,
    es: `${BASE_URL}/es/video-to-mp3`,
    'x-default': `${BASE_URL}/en/video-to-mp3`,
  };

  const title = `${await t('title')} - Extract Audio Free & Local`;
  const description = await t('description');

  const softwareSchema = getSoftwareApplicationSchema({
    name: await t('title'),
    description: await t('description'),
    category: 'video',
    url: canonical,
    locale,
    features: [
      'Extract audio from MP4, WebM, MOV, AVI, MKV',
      'Output as MP3 or WAV format',
      'Adjustable bitrate (64-320 kbps)',
      'Preserve metadata (title, artist, album)',
      'Batch processing support',
      'No file uploads - fully local',
    ],
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'ZeroUp', url: BASE_URL },
    { name: await common('tools'), url: `${BASE_URL}/${locale}/tools` },
    { name: await common('video'), url: `${BASE_URL}/${locale}/tools/video` },
    { name: await t('title'), url: canonical },
  ]);

  const combinedSchema = { '@graph': [softwareSchema, breadcrumbSchema] };

  const metadata: Metadata = {
    title: { default: title, template: '%s | ZeroUp' },
    description,
    keywords: 'video to mp3, extract audio from video, mp4 to mp3, video audio extractor, free online, local processing',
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

export default async function VideoToMp3Page({ params }: PageProps) {
  const { locale } = await params;
  return <VideoToMp3Client locale={locale} />;
}