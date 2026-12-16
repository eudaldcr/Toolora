import { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { ImageToWebpClient } from './ImageToWebpClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: `Image to WebP Converter - ${t('defaultTitle')}`,
    description: 'Convert JPEG, PNG, GIF, BMP, and TIFF images to WebP format. Lossy and lossless options, adjustable quality, batch conversion.',
    alternates: {
      canonical: `https://toolora.com/${locale}/image-to-webp`,
      languages: {
        en: 'https://toolora.com/en/image-to-webp',
        es: 'https://toolora.com/es/convertir-a-webp',
        'x-default': 'https://toolora.com/en/image-to-webp',
      },
    },
  };
}

export default async function ImageToWebpPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-pulse text-gray-400">Loading Image to WebP Converter...</div></div>}>
      <ImageToWebpClient locale={locale} />
    </Suspense>
  );
}