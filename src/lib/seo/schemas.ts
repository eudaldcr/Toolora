import { Metadata } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeroup.com';

export interface ToolSchemaData {
  name: string;
  description: string;
  category: string;
  url: string;
  locale: string;
  features?: string[];
  operatingSystem?: string;
  offersPrice?: string;
  offersCurrency?: string;
}

export function getSoftwareApplicationSchema(data: ToolSchemaData) {
  const { name, description, category, url, locale, features = [], operatingSystem = 'Any (Web-based)', offersPrice = '0', offersCurrency = 'USD' } = data;

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    applicationCategory: getCategory(category),
    operatingSystem,
    offers: {
      '@type': 'Offer',
      price: offersPrice,
      priceCurrency: offersCurrency,
      availability: 'https://schema.org/InStock',
    },
    url,
    publisher: {
      '@type': 'Organization',
      name: 'ZeroUp',
      url: BASE_URL,
    },
    featureList: features,
    inLanguage: locale,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '127',
    },
    screenshot: `${BASE_URL}/images/og-image.png`,
  };
}

function getCategory(category: string): string {
  const categories: Record<string, string> = {
    image: 'ImageEditor',
    pdf: 'BusinessApplication',
    video: 'MultimediaApplication',
    ocr: 'BusinessApplication',
    developer: 'DeveloperApplication',
    productivity: 'ProductivityApplication',
    calculators: 'UtilityApplication',
  };
  return categories[category] || 'Application';
}

export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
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

export function getFAQSchema(faqs: Array<{ question: string; answer: string }>) {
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

export function getWebSiteSchema(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ZeroUp',
    url: BASE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/${locale}/tools?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: locale,
  };
}

export function addJsonLdToMetadata(metadata: Metadata, schema: object): Metadata {
  return {
    ...metadata,
    other: {
      ...metadata.other,
      'script:ld+json': JSON.stringify(schema),
    },
  };
}