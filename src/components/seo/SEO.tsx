import { Metadata } from 'next';
import { siteConfig } from '@/config';
import { getTranslations } from 'next-intl/server';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;
  hreflang?: { en: string; es: string };
  structuredData?: object;
  noIndex?: boolean;
  noFollow?: boolean;
}

export async function generateMetadata(props: SEOProps, locale: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = siteConfig.url;

  const title = props.title || t('defaultTitle');
  const description = props.description || t('defaultDescription');
  const canonical = props.canonical ? `${baseUrl}${props.canonical}` : baseUrl;
  const ogTitle = props.ogTitle || t('ogTitle');
  const ogDescription = props.ogDescription || t('ogDescription');
  const ogImage = props.ogImage ? `${baseUrl}${props.ogImage}` : `${baseUrl}${siteConfig.ogImage}`;
  const twitterCard = props.twitterCard || t('twitterCard');

  const alternates: Record<string, string> = {
    canonical,
  };

  if (props.hreflang) {
    alternates['en'] = `${baseUrl}${props.hreflang.en}`;
    alternates['es'] = `${baseUrl}${props.hreflang.es}`;
    alternates['x-default'] = `${baseUrl}/en`;
  }

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternates,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: siteConfig.name,
      type: 'website',
      locale,
      alternateLocale: ['en', 'es'],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: twitterCard as 'summary' | 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    robots: {
      index: !props.noIndex,
      follow: !props.noFollow,
      googleBot: {
        index: !props.noIndex,
        follow: !props.noFollow,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: props.structuredData ? {
      'script:ld+json': JSON.stringify(props.structuredData),
    } : {},
  };
}

export function generateToolStructuredData(
  toolName: string,
  toolDescription: string,
  toolUrl: string,
  category: string,
  locale: string
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: toolName,
    description: toolDescription,
    url: toolUrl,
    applicationCategory: category,
    operatingSystem: 'Web Browser',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Toolora',
      url: 'https://toolora.com',
    },
    inLanguage: locale,
  };
}

export function generateWebSiteStructuredData(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Toolora',
    url: 'https://toolora.com',
    description: 'Free online tools for image processing, PDF manipulation, and productivity.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://toolora.com/search?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Toolora',
      url: 'https://toolora.com',
    },
  };
}

export function generateBreadcrumbStructuredData(
  items: { name: string; url: string }[]
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateFAQStructuredData(
  faqs: { question: string; answer: string }[]
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}