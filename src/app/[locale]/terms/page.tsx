import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/ui/Card';
import { CheckCircle, Shield, Gavel, FileText, Lock, Mail, Globe } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface TermsTranslations {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: Array<{ title: string; content: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'terms' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('intro');
  const canonical = `${baseUrl}/${locale}/terms`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/terms`,
        es: `${baseUrl}/es/terminos`,
        'x-default': `${baseUrl}/en/terms`,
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

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'terms' });
  const common = await getTranslations({ locale, namespace: 'common' });

  // Build termsT object - next-intl v4: call t() for each key
  const termsT: TermsTranslations = {
    title: t('title'),
    lastUpdated: t('lastUpdated'),
    intro: t('intro'),
    sections: [
      { title: t('sections.0.title'), content: t('sections.0.content') },
      { title: t('sections.1.title'), content: t('sections.1.content') },
      { title: t('sections.2.title'), content: t('sections.2.content') },
      { title: t('sections.3.title'), content: t('sections.3.content') },
      { title: t('sections.4.title'), content: t('sections.4.content') },
      { title: t('sections.5.title'), content: t('sections.5.content') },
      { title: t('sections.6.title'), content: t('sections.6.content') },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{termsT.title}</h1>
          <p className="text-gray-500 mt-2">{termsT.lastUpdated}</p>
        </div>

        <div className="prose prose-indigo max-w-none">
          <p className="text-gray-600 mb-8">{termsT.intro}</p>

          {termsT.sections.map((section, index) => (
            <section key={index} className="mb-10">
              <div className="flex items-start gap-3 mb-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  {section.title.includes('Use') && <FileText className="h-5 w-5" />}
                  {section.title.includes('Warranty') && <Shield className="h-5 w-5" />}
                  {section.title.includes('Liability') && <Gavel className="h-5 w-5" />}
                  {section.title.includes('Intellectual') && <Lock className="h-5 w-5" />}
                  {section.title.includes('Modification') && <FileText className="h-5 w-5" />}
                  {section.title.includes('Governing') && <Globe className="h-5 w-5" />}
                  {section.title.includes('Contact') && <Mail className="h-5 w-5" />}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
              </div>
              <p className="text-gray-600 ml-13">{section.content}</p>
            </section>
          ))}
        </div>

        <Card variant="outlined" padding="lg" className="mt-8 bg-indigo-50 border-indigo-200">
          <h3 className="font-semibold text-indigo-900 mb-2">Key Points</h3>
          <ul className="text-indigo-700 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Free for personal and commercial use</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> No warranty - use at your own risk</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> You own your processed files</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> We may modify tools without notice</li>
            <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Governed by Spanish law</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}