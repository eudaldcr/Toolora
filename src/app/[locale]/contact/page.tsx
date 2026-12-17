import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ContactForm from './ContactForm';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: `Contact - ${t('defaultTitle')}`,
    description: 'Contact the ZeroUp team. We\'d love to hear your feedback, suggestions, or bug reports.',
    alternates: {
      canonical: `https://zeroup.com/${locale}/contact`,
      languages: {
        en: 'https://zeroup.com/en/contact',
        es: 'https://zeroup.com/es/contacto',
        'x-default': 'https://zeroup.com/en/contact',
      },
    },
  };
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;

  return <ContactForm />;
}