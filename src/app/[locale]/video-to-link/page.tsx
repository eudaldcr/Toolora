import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import VideoToLinkClient from './VideoToLinkClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'videoToLink' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('description');
  const canonical = `${baseUrl}/${locale}/video-to-link`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/video-to-link`,
        es: `${baseUrl}/es/video-a-enlace`,
        'x-default': `${baseUrl}/en/video-to-link`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'ZeroUp',
      type: 'website',
      locale,
      images: [{ url: `${baseUrl}/images/og-image.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/images/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

interface VideoToLinkTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

export default async function VideoToLinkPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'videoToLink' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const videoToLinkT: VideoToLinkTranslations = {
    title: t('title'),
    subtitle: t('subtitle'),
    description: t('description'),
    features: [
      t('features.0'),
      t('features.1'),
      t('features.2'),
      t('features.3'),
      t('features.4'),
    ],
    useCases: [
      t('useCases.0'),
      t('useCases.1'),
      t('useCases.2'),
      t('useCases.3'),
    ],
    faq: [
      { question: t('faq.0.question'), answer: t('faq.0.answer') },
      { question: t('faq.1.question'), answer: t('faq.1.answer') },
      { question: t('faq.2.question'), answer: t('faq.2.answer') },
    ],
  };

  const commonTranslations = {
    privacyNotice: common('privacyNotice'),
    filesProcessed: common('filesProcessed'),
    cancelled: common('cancelled'),
    cancel: common('cancel'),
    download: common('download'),
    error: common('error'),
    complete: common('complete'),
  };

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'Video & Audio', href: `/${locale}/tools/video` },
    { label: videoToLinkT.title, current: true },
  ];

  return (
    <VideoToLinkClient
      commonTranslations={commonTranslations}
      locale={locale}
      videoToLinkT={videoToLinkT}
      breadcrumbs={breadcrumbs}
    />
  );
}