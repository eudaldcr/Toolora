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
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: `Help Center - ${t('defaultTitle')}`,
    description: 'Find answers to common questions about Toolora. Learn how to use our tools, troubleshoot issues, and get support.',
    alternates: {
      canonical: `https://toolora.com/${locale}/help`,
      languages: {
        en: 'https://toolora.com/en/help',
        es: 'https://toolora.com/es/help',
        'x-default': 'https://toolora.com/en/help',
      },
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