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
  const t = await getTranslations({ locale, namespace: 'blog' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('subtitle');
  const canonical = `${baseUrl}/${locale}/blog`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/blog`,
        es: `${baseUrl}/es/blog`,
        'x-default': `${baseUrl}/en/blog`,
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