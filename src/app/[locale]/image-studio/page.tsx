import { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { ImageStudioClient } from './ImageStudioClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface ImageStudioTranslations {
  title: string;
  subtitle: string;
  uploadArea: {
    title: string;
    description: string;
    formats: string;
  };
  presets: {
    title: string;
    description: string;
    custom: string;
  };
  operations: {
    title: string;
    resize: string;
    compress: string;
    convert: string;
    rename: string;
    maintainAspectRatio: string;
    customDimensions: string;
    width: string;
    height: string;
    format: string;
  };
  preview: {
    title: string;
    noPreview: string;
  };
  stats: {
    filesProcessed: string;
    totalReduction: string;
    averageReduction: string;
    timeElapsed: string;
  };
  actions: {
    process: string;
    cancel: string;
    clearResults: string;
    downloadZip: string;
    downloadAll: string;
    processing: string;
  };
  errors: {
    noFiles: string;
    processingFailed: string;
    fileTooLarge: string;
    unsupportedFormat: string;
    memoryError: string;
    genericError: string;
  };
}

interface CommonTranslations {
  tools: string;
  quality: string;
  download: string;
  error: string;
  complete: string;
  errors: {
    noFiles: string;
    genericError: string;
  };
  privacyNotice: string;
  filesProcessed: string;
  cancelled: string;
  cancel: string;
}

function convertImageStudioTranslations(t: (key: string) => string): ImageStudioTranslations {
  return {
    title: t('title'),
    subtitle: t('subtitle'),
    uploadArea: {
      title: t('uploadArea.title'),
      description: t('uploadArea.description'),
      formats: t('uploadArea.formats'),
    },
    presets: {
      title: t('presets.title'),
      description: t('presets.description'),
      custom: t('presets.custom'),
    },
    operations: {
      title: t('operations.title'),
      resize: t('operations.resize'),
      compress: t('operations.compress'),
      convert: t('operations.convert'),
      rename: t('operations.rename'),
      maintainAspectRatio: t('operations.maintainAspectRatio'),
      customDimensions: t('operations.customDimensions'),
      width: t('operations.width'),
      height: t('operations.height'),
      format: t('operations.format'),
    },
    preview: {
      title: t('preview.title'),
      noPreview: t('preview.noPreview'),
    },
    stats: {
      filesProcessed: t('stats.filesProcessed'),
      totalReduction: t('stats.totalReduction'),
      averageReduction: t('stats.averageReduction'),
      timeElapsed: t('stats.timeElapsed'),
    },
    actions: {
      process: t('actions.process'),
      cancel: t('actions.cancel'),
      clearResults: t('actions.clearResults'),
      downloadZip: t('actions.downloadZip'),
      downloadAll: t('actions.downloadAll'),
      processing: t('actions.processing'),
    },
    errors: {
      noFiles: t('errors.noFiles'),
      processingFailed: t('errors.processingFailed'),
      fileTooLarge: t('errors.fileTooLarge'),
      unsupportedFormat: t('errors.unsupportedFormat'),
      memoryError: t('errors.memoryError'),
      genericError: t('errors.genericError'),
    },
  };
}

function convertCommonTranslations(t: (key: string) => string): CommonTranslations {
  return {
    tools: t('tools'),
    quality: t('quality'),
    download: t('download'),
    error: t('error'),
    complete: t('complete'),
    errors: {
      noFiles: t('errors.noFiles'),
      genericError: t('errors.genericError'),
    },
    privacyNotice: t('privacyNotice'),
    filesProcessed: t('filesProcessed'),
    cancelled: t('cancelled'),
    cancel: t('cancel'),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'imageStudio' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('subtitle');
  const canonical = `${baseUrl}/${locale}/image-studio`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/image-studio`,
        es: `${baseUrl}/es/editor-imagenes`,
        'x-default': `${baseUrl}/en/image-studio`,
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

export default async function ImageStudioPage({ params }: PageProps) {
  const { locale } = await params;
  const imageStudioT = await getTranslations({ locale, namespace: 'imageStudio' });
  const commonT = await getTranslations({ locale, namespace: 'common' });

  const imageStudioTranslations = convertImageStudioTranslations(imageStudioT);
  const commonTranslations = convertCommonTranslations(commonT);

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-pulse text-gray-400">Loading Image Studio...</div></div>}>
      <ImageStudioClient
        locale={locale}
        imageStudioTranslations={imageStudioTranslations}
        commonTranslations={commonTranslations}
      />
    </Suspense>
  );
}