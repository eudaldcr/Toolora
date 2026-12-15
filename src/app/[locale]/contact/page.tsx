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
    description: 'Contact the Toolora team. We\'d love to hear your feedback, suggestions, or bug reports.',
    alternates: {
      canonical: `https://toolora.com/${locale}/contact`,
      languages: {
        en: 'https://toolora.com/en/contact',
        es: 'https://toolora.com/es/contacto',
        'x-default': 'https://toolora.com/en/contact',
      },
    },
  };
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;

  return <ContactForm />;
}