import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { categories, tools } from '@/config';
import { CategoryCard } from '@/components/tools/CategoryCard';
import { ToolCard } from '@/components/tools/ToolCard';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const seo = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `${await t('categories.title')} | ${seo('defaultTitle')}`;
  const description = 'Browse tools by category on ZeroUp. Image tools, PDF tools, text utilities, developer tools, calculators, and productivity tools.';
  const canonical = `${baseUrl}/${locale}/categories`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/categories`,
        es: `${baseUrl}/es/categorias`,
        'x-default': `${baseUrl}/en/categories`,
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

export default async function CategoriesPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const categoriesWithTools = categories.map(category => ({
    ...category,
    toolCount: tools.filter(t => t.category === category.id).length,
    categoryTools: tools.filter(t => t.category === category.id),
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tool Categories</h1>
          <p className="text-gray-600 mt-1">Browse tools organized by category</p>
        </div>

        <div className="space-y-12">
          {categoriesWithTools.map(category => (
            <section key={category.id}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-gray-900">{category.name[locale as keyof typeof category.name] || category.name.en}</h2>
                  <span className="px-2 py-0.5 text-sm font-medium bg-gray-100 text-gray-600 rounded-full">
                    {category.toolCount} tool{category.toolCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.categoryTools.map(tool => (
                  <ToolCard key={tool.id} tool={tool} locale={locale} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}