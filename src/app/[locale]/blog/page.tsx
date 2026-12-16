import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { BlogClient } from './BlogClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface BlogTranslations {
  title: string;
  subtitle: string;
  morePosts: string;
  tryTools: string;
}

interface CommonTranslations {
  viewAll: string;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: `Blog - ${t('defaultTitle')}`,
    description: 'Latest updates, tutorials, and tips from the Toolora team.',
    alternates: {
      canonical: `https://toolora.com/${locale}/blog`,
      languages: {
        en: 'https://toolora.com/en/blog',
        es: 'https://toolora.com/es/blog',
        'x-default': 'https://toolora.com/en/blog',
      },
    },
  };
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params;
  const blogFn = await getTranslations({ locale, namespace: 'blog' });
  const commonFn = await getTranslations({ locale, namespace: 'common' });

  const blogTranslations: BlogTranslations = {
    title: blogFn('title'),
    subtitle: blogFn('subtitle'),
    morePosts: blogFn('morePosts'),
    tryTools: blogFn('tryTools'),
  };

  const commonTranslations: CommonTranslations = {
    viewAll: commonFn('viewAll'),
  };

  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-pulse text-gray-400">Loading blog...</div></div>}>
      <BlogClient locale={locale} blogTranslations={blogTranslations} commonTranslations={commonTranslations} />
    </Suspense>
  );
}