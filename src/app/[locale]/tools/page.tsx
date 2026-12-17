import { Metadata } from 'next';
import { Suspense } from 'react';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/lib/i18n/navigation';
import { tools, categories } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { CategoryCard } from '@/components/tools/CategoryCard';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LayoutDashboard, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface LocaleConfig {
  en: string;
  es: string;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = `All Tools | ${await t('defaultTitle')}`;
  const description = 'Browse all free online tools available on ZeroUp. Image processing, PDF tools, text utilities, developer tools, and more.';
  const canonical = `${baseUrl}/${locale}/tools`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        en: `${baseUrl}/en/tools`,
        es: `${baseUrl}/es/herramientas`,
        'x-default': `${baseUrl}/en/tools`,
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

export default async function ToolsPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const common = await getTranslations({ locale, namespace: 'common' });

  const commonTranslations = {
    tool: common('tool'),
    tools: common('tools'),
    viewAll: common('viewAll'),
  };

  const imageStudioHref = getPathname({ locale, href: '/image-studio' });

  const featuredTools = tools.filter(tool => tool.featured && !tool.isStudio);
  const otherTools = tools.filter(tool => !tool.featured && !tool.isStudio);
  const imageStudioTool = tools.find(tool => tool.isStudio);

  const getLocalizedString = (obj: LocaleConfig, loc: string): string => {
    return obj[loc as keyof LocaleConfig] || obj.en;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Tools</h1>
          <p className="text-gray-600 mt-1">Browse our complete collection of free online tools</p>
        </div>

        {imageStudioTool && (
          <div className="mb-12">
            <Card variant="outlined" padding="lg" className="bg-indigo-50 border-indigo-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <LayoutDashboard className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{getLocalizedString(imageStudioTool.name, locale)}</h2>
                    <p className="text-gray-600 mt-1">{getLocalizedString(imageStudioTool.description, locale)}</p>
                  </div>
                </div>
                <a href={imageStudioHref}>
                  <Button size="lg">
                    Open Image Studio
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </a>
              </div>
            </Card>
          </div>
        )}

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
            <Badge variant="outline">{categories.length} categories</Badge>
          </div>
          <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse h-48 bg-gray-100 rounded-xl" />
          ))}</div>}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(category => (
                <CategoryCard key={category.id} category={category} locale={locale} commonTranslations={commonTranslations} />
              ))}
            </div>
          </Suspense>
        </section>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Featured Tools</h2>
            <Badge variant="info">{featuredTools.length} tools</Badge>
          </div>
          <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse h-48 bg-gray-100 rounded-xl" />
          ))}</div>}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTools.map(tool => (
                <ToolCard key={tool.id} tool={tool} locale={locale} featured />
              ))}
            </div>
          </Suspense>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">All Tools</h2>
            <Badge variant="outline">{otherTools.length} tools</Badge>
          </div>
          <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="animate-pulse h-48 bg-gray-100 rounded-xl" />
          ))}</div>}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherTools.map(tool => (
                <ToolCard key={tool.id} tool={tool} locale={locale} />
              ))}
            </div>
          </Suspense>
        </section>
      </div>
    </div>
  );
}