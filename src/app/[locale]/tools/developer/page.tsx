import { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { tools, categories } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { Link } from '@/lib/i18n/navigation';
import { ChevronLeft, ArrowRight } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const categoryId = 'developer';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const cat = categories.find(c => c.id === categoryId);
  const catName = cat?.name[locale as keyof typeof cat.name] || cat?.name.en || 'Developer Tools';

  return {
    title: `${catName} - ${t('defaultTitle')}`,
    description: `Browse all ${catName.toLowerCase()} on Toolora. Free online tools for JSON formatting, code utilities, and development workflows.`,
    alternates: {
      canonical: `https://toolora.com/${locale}/tools/developer`,
      languages: {
        en: 'https://toolora.com/en/tools/developer',
        es: 'https://toolora.com/es/herramientas/desarrollador',
        'x-default': 'https://toolora.com/en/tools/developer',
      },
    },
  };
}

export default async function CategoryToolsPage({ params }: PageProps) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: 'common' });

  const category = categories.find(c => c.id === categoryId);
  const categoryTools = tools.filter(tool => tool.category === categoryId);

  const catName = category?.name[locale as keyof typeof category.name] || category?.name.en || 'Developer Tools';
  const catDesc = category?.description[locale as keyof typeof category.description] || category?.description.en || 'Utilities for developers and technical workflows';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground mb-8"
        >
          <ChevronLeft className="h-4 w-4" />
          {common('tools') || 'All Tools'}
        </Link>

        <header className="mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-3">
            {catName}
          </h1>
          <p className="text-lg text-foreground-muted max-w-2xl">
            {catDesc}
          </p>
        </header>

        <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse h-48 bg-gray-100 rounded-xl" />
        ))}</div>}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} locale={locale} featured={tool.featured} />
            ))}
          </div>
        </Suspense>

        <div className="mt-12 text-center">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium"
          >
            <ArrowRight className="h-4 w-4" />
            {common('viewAll') || 'View all tools'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}