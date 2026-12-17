import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/ui/Card';
import { Cookie, CheckCircle, Eye, Shield, Lock, Mail, Globe } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface CookiesTranslations {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: Array<{ title: string; content: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cookies' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('intro');
  const canonical = `${baseUrl}/${locale}/cookies`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/cookies`,
        es: `${baseUrl}/es/cookies`,
        'x-default': `${baseUrl}/en/cookies`,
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

export default async function CookiesPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cookies' });
  const common = await getTranslations({ locale, namespace: 'common' });

  // Build cookiesT object - next-intl v4: call t() for each key
  const cookiesT: CookiesTranslations = {
    title: t('title'),
    lastUpdated: t('lastUpdated'),
    intro: t('intro'),
    sections: [
      { title: t('sections.0.title'), content: t('sections.0.content') },
      { title: t('sections.1.title'), content: t('sections.1.content') },
      { title: t('sections.2.title'), content: t('sections.2.content') },
      { title: t('sections.3.title'), content: t('sections.3.content') },
      { title: t('sections.4.title'), content: t('sections.4.content') },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{cookiesT.title}</h1>
          <p className="text-gray-500 mt-2">{cookiesT.lastUpdated}</p>
        </div>

        <div className="prose prose-indigo max-w-none">
          <p className="text-gray-600 mb-8">{cookiesT.intro}</p>

          {cookiesT.sections.map((section, index) => (
            <section key={index} className="mb-10">
              <div className="flex items-start gap-3 mb-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  {section.title.includes('What') && <Cookie className="h-5 w-5" />}
                  {section.title.includes('We Use') && <Eye className="h-5 w-5" />}
                  {section.title.includes('Third') && <Globe className="h-5 w-5" />}
                  {section.title.includes('Managing') && <Shield className="h-5 w-5" />}
                  {section.title.includes('Consent') && <Lock className="h-5 w-5" />}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
              </div>
              <p className="text-gray-600 ml-13">{section.content}</p>
            </section>
          ))}
        </div>

        <Card variant="outlined" padding="lg" className="mt-8 bg-indigo-50 border-indigo-200">
          <h3 className="font-semibold text-indigo-900 mb-2">Current Cookie Usage</h3>
          <ul className="text-indigo-700 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Language preference (essential)</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Consent state (essential)</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> No marketing cookies</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> No tracking cookies</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Umami Analytics: no cookies</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}