import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import PdfOrganizerClient from './PdfOrganizerClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pdfOrganizer' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('description');
  const canonical = `${baseUrl}/${locale}/pdf-organizer`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/pdf-organizer`,
        es: `${baseUrl}/es/organizador-pdf`,
        'x-default': `${baseUrl}/en/pdf-organizer`,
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

export default async function PdfOrganizerPage({ params }: PageProps) {
  const { locale } = await params;
  return <PdfOrganizerClient locale={locale} />;
}