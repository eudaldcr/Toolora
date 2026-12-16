import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/lib/i18n/navigation';
import { tools, categories } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { ChevronLeft, ArrowRight } from 'lucide-react';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const categoryId = 'calculators';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const cat = categories.find(c => c.id === categoryId);
  const catName = cat?.name[locale as keyof typeof cat.name] || cat?.name.en || 'Calculators';

  return {
    title: `${catName} - ${t('defaultTitle')}`,
    description: `Browse all ${catName.toLowerCase()} on Toolora. Free online calculators for quick calculations and everyday needs.`,
    alternates: {
      canonical: `https://toolora.com/${locale}/tools/calculators`,
      languages: {
        en: 'https://toolora.com/en/tools/calculators',
        es: 'https://toolora.com/es/herramientas/calculadoras',
        'x-default': 'https://toolora.com/en/tools/calculators',
      },
    },
  };
}

export default async function CategoryToolsPage({ params }: PageProps) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: 'common' });

  const category = categories.find(c => c.id === categoryId);
  const categoryTools = tools.filter(tool => tool.category === categoryId);

  const catName = category?.name[locale as keyof typeof category.name] || category?.name.en || 'Calculators';
  const catDesc = category?.description[locale as keyof typeof category.description] || category?.description.en || 'Quick calculations for everyday needs';

  const toolsHref = getPathname({ locale, href: '/tools' });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <a
          href={toolsHref}
          className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground mb-8"
        >
          <ChevronLeft className="h-4 w-4" />
          {common('tools') || 'All Tools'}
        </a>

        <header className="mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-3">
            {catName}
          </h1>
          <p className="text-lg text-foreground-muted max-w-2xl">
            {catDesc}
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryTools.map(tool => (
            <ToolCard key={tool.id} tool={tool} locale={locale} featured={tool.featured} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <a
            href={toolsHref}
            className="inline-flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium"
          >
            <ArrowRight className="h-4 w-4" />
            {common('viewAll') || 'View all tools'}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}