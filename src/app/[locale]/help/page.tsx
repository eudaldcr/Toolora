import { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import { ChevronLeft } from 'lucide-react';
import { HelpClient } from './HelpClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface HelpTranslations {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  contactSupport: string;
  stillNeedHelp: string;
  contactDescription: string;
  emailUs: string;
  githubIssues: string;
}

interface CommonTranslations {
  viewAll: string;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'help' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('subtitle');
  const canonical = `${baseUrl}/${locale}/help`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/help`,
        es: `${baseUrl}/es/ayuda`,
        'x-default': `${baseUrl}/en/help`,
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

export default async function HelpPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'help' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const helpTranslations: HelpTranslations = {
    title: t('title'),
    subtitle: t('subtitle'),
    searchPlaceholder: t('searchPlaceholder') || 'Search help articles...',
    contactSupport: t('contactSupport') || 'Contact Support',
    stillNeedHelp: t('stillNeedHelp') || 'Still need help?',
    contactDescription: t('contactDescription') || "Can't find what you're looking for? Our team is here to help.",
    emailUs: t('emailUs') || 'Email Us',
    githubIssues: t('githubIssues') || 'GitHub Issues',
  };

  const commonTranslations: CommonTranslations = {
    viewAll: common('viewAll'),
  };

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-pulse text-gray-400">Loading help center...</div></div>}>
      <HelpClient locale={locale} helpTranslations={helpTranslations} commonTranslations={commonTranslations} />
    </Suspense>
  );
}