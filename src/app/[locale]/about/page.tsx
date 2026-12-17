import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Shield, Users, Heart, Globe, CheckCircle, Mail, GitBranch, X } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface ValueItem {
  title: string;
  description: string;
}

interface AboutTranslations {
  title: string;
  mission: string;
  missionText: string;
  values: {
    title: string;
    items: ValueItem[];
  };
  team: {
    title: string;
    description: string;
  };
  contact: {
    title: string;
    description: string;
    email: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('title')} | ${seo('defaultTitle')}`;
  const description = await t('missionText');
  const canonical = `${baseUrl}/${locale}/about`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/about`,
        es: `${baseUrl}/es/acerca-de`,
        'x-default': `${baseUrl}/en/about`,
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

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  const common = await getTranslations({ locale, namespace: 'common' });

  // Build aboutT object - next-intl v4: call t() for each key
  const aboutT: AboutTranslations = {
    title: t('title'),
    mission: t('mission'),
    missionText: t('missionText'),
    values: {
      title: t('values.title'),
      items: [
        { title: t('values.items.0.title'), description: t('values.items.0.description') },
        { title: t('values.items.1.title'), description: t('values.items.1.description') },
        { title: t('values.items.2.title'), description: t('values.items.2.description') },
        { title: t('values.items.3.title'), description: t('values.items.3.description') },
      ],
    },
    team: {
      title: t('team.title'),
      description: t('team.description'),
    },
    contact: {
      title: t('contact.title'),
      description: t('contact.description'),
      email: t('contact.email'),
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900">{aboutT.title}</h1>
          <p className="text-gray-600 mt-2">{aboutT.missionText}</p>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Heart className="h-6 w-6 text-indigo-600" />
            {aboutT.values.title}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {aboutT.values.items.map((value, index) => (
              <Card key={index} variant="outlined" padding="lg">
                <div className="h-12 w-12 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-600" />
            {aboutT.team.title}
          </h2>
          <Card variant="outlined" padding="lg">
            <p className="text-gray-600">{aboutT.team.description}</p>
            <div className="mt-6 flex gap-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                <GitBranch className="h-5 w-5" />
                GitHub
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                <X className="h-5 w-5" />
                X
              </a>
              <a href="mailto:hello@zeroup.com" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                <Mail className="h-5 w-5" />
                Email
              </a>
            </div>
          </Card>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Shield className="h-6 w-6 text-indigo-600" />
            Privacy & Security
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card variant="outlined" padding="lg">
              <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Local Processing</h3>
              <p className="text-gray-600">Most tools process files entirely in your browser. Your data never leaves your device.</p>
            </Card>
            <Card variant="outlined" padding="lg">
              <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Tracking</h3>
              <p className="text-gray-600">We use privacy-friendly analytics (Umami) that doesn't use cookies or track personal data.</p>
            </Card>
            <Card variant="outlined" padding="lg">
              <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">HTTPS Everywhere</h3>
              <p className="text-gray-600">All connections are encrypted. We enforce HTTPS for all pages and assets.</p>
            </Card>
            <Card variant="outlined" padding="lg">
              <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Registration</h3>
              <p className="text-gray-600">Use all tools immediately without creating an account or providing personal information.</p>
            </Card>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Mail className="h-6 w-6 text-indigo-600" />
            {aboutT.contact.title}
          </h2>
          <Card variant="outlined" padding="lg">
            <p className="text-gray-600 mb-6">{aboutT.contact.description}</p>
            <a href="mailto:hello@zeroup.com" className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
              <Mail className="h-5 w-5" />
              {aboutT.contact.email}
            </a>
          </Card>
        </section>
      </div>
    </div>
  );
}