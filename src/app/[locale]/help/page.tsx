import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import { ArrowRight, Search, Mail, GitBranch, ChevronLeft, BookOpen, LifeBuoy, MessageSquare, CheckCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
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

const helpCategories = [
  {
    icon: BookOpen,
    title: { en: 'Getting Started', es: 'Primeros Pasos' },
    description: { en: 'Learn the basics of using Toolora tools', es: 'Aprende lo básico para usar las herramientas de Toolora' },
    articles: [
      { en: 'How to use Image Compressor', es: 'Cómo usar el Compresor de Imágenes' },
      { en: 'Batch processing multiple files', es: 'Procesamiento por lotes de múltiples archivos' },
      { en: 'Understanding presets', es: 'Entendiendo los presets' },
      { en: 'Downloading your results', es: 'Descargando tus resultados' },
    ],
  },
  {
    icon: LifeBuoy,
    title: { en: 'Troubleshooting', es: 'Solución de Problemas' },
    description: { en: 'Common issues and how to fix them', es: 'Problemas comunes y cómo resolverlos' },
    articles: [
      { en: 'File too large error', es: 'Error de archivo demasiado grande' },
      { en: 'Unsupported format message', es: 'Mensaje de formato no compatible' },
      { en: 'Processing stuck or slow', es: 'Procesamiento atascado o lento' },
      { en: 'Download not working', es: 'La descarga no funciona' },
    ],
  },
  {
    icon: MessageSquare,
    title: { en: 'Features & Tips', es: 'Funciones y Consejos' },
    description: { en: 'Get the most out of Toolora', es: 'Saca el máximo provecho de Toolora' },
    articles: [
      { en: 'Using Image Studio presets', es: 'Usando los presets de Image Studio' },
      { en: 'PDF merge vs split guide', es: 'Guía: combinar vs dividir PDF' },
      { en: 'JSON formatting best practices', es: 'Mejores prácticas para formatear JSON' },
      { en: 'QR code customization options', es: 'Opciones de personalización de códigos QR' },
    ],
  },
  {
    icon: CheckCircle,
    title: { en: 'Privacy & Security', es: 'Privacidad y Seguridad' },
    description: { en: 'How we protect your data', es: 'Cómo protegemos tus datos' },
    articles: [
      { en: 'Local processing explained', es: 'Explicación del procesamiento local' },
      { en: 'What data we collect', es: 'Qué datos recopilamos' },
      { en: 'File retention policy', es: 'Política de retención de archivos' },
      { en: 'GDPR compliance', es: 'Cumplimiento GDPR' },
    ],
  },
];

export default async function HelpPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'help' });
  const common = await getTranslations({ locale, namespace: 'common' });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground mb-8"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <header className="mb-12 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight mb-4">
            {t('title')}
          </h1>
          <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </header>

        <div className="mb-12 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted" />
            <input
              type="search"
              placeholder={t('searchPlaceholder') || 'Search help articles...'}
              className="w-full pl-10 pr-4 py-3 text-base bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-medium text-white bg-brand-600 rounded-xl hover:bg-brand-700 transition-colors"
          >
            <Mail className="h-4 w-4" />
            {t('contactSupport') || 'Contact Support'}
          </Link>
        </div>

        <div className="space-y-8">
          {helpCategories.map((category, catIndex) => (
            <section key={catIndex} className="bg-background border border-border rounded-2xl overflow-hidden">
              <div className="p-6 lg:p-8 bg-surface-50 border-b border-border">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center">
                    <category.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {category.title[locale as keyof typeof category.title] || category.title.en}
                    </h2>
                    <p className="text-foreground-muted mt-1">
                      {category.description[locale as keyof typeof category.description] || category.description.en}
                    </p>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-border">
                {category.articles.map((article, artIndex) => (
                  <button
                    key={artIndex}
                    className="flex items-center justify-between p-6 hover:bg-surface-50 transition-colors w-full text-left"
                    onClick={() => alert('Help article coming soon!')}
                  >
                    <span className="text-foreground hover:text-brand-600 transition-colors">
                      {article[locale as keyof typeof article] || article.en}
                    </span>
                    <ArrowRight className="h-5 w-5 text-foreground-muted" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 p-8 bg-brand-50 border border-brand-100 rounded-2xl text-center">
          <h3 className="text-xl font-bold text-foreground mb-2">
            {t('stillNeedHelp') || 'Still need help?'}
          </h3>
          <p className="text-foreground-muted mb-6 max-w-xl mx-auto">
            {t('contactDescription') || "Can't find what you're looking for? Our team is here to help."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-medium text-white bg-brand-600 rounded-xl hover:bg-brand-700 transition-colors"
            >
              <Mail className="h-4 w-4" />
              {t('emailUs') || 'Email Us'}
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-medium text-brand-600 bg-brand-50 rounded-xl hover:bg-brand-100 transition-colors"
            >
              <GitBranch className="h-4 w-4" />
              {t('githubIssues') || 'GitHub Issues'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}