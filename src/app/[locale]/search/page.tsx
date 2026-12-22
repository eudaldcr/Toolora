import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { tools } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Link } from '@/lib/i18n/navigation';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const { q } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const baseUrl = 'https://zeroup.vercel.app';

  const title = q ? `Search: ${q} | ${await t('defaultTitle')}` : `Search Tools | ${await t('defaultTitle')}`;
  const description = q
    ? `Search results for "${q}" on ZeroUp. Find free online tools for image processing, PDF manipulation, and productivity.`
    : 'Search all free online tools available on ZeroUp. Image processing, PDF tools, text utilities, developer tools, and more.';

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}/search${q ? `?q=${encodeURIComponent(q)}` : ''}`,
      languages: {
        en: `${baseUrl}/en/search${q ? `?q=${encodeURIComponent(q)}` : ''}`,
        es: `${baseUrl}/es/buscar${q ? `?q=${encodeURIComponent(q)}` : ''}`,
        'x-default': `${baseUrl}/en/search${q ? `?q=${encodeURIComponent(q)}` : ''}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}/search${q ? `?q=${encodeURIComponent(q)}` : ''}`,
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

export default async function SearchPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { q } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'home' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const header = await getTranslations({ locale, namespace: 'header' });

  const query = q || '';
  const searchResults = query
    ? tools.filter(tool => {
        const name = tool.name[locale as keyof typeof tool.name] || tool.name.en;
        const description = tool.description[locale as keyof typeof tool.description] || tool.description.en;
        const category = tool.category;
        const searchTerm = query.toLowerCase();
        return (
          name.toLowerCase().includes(searchTerm) ||
          description.toLowerCase().includes(searchTerm) ||
          category.toLowerCase().includes(searchTerm)
        );
      })
    : [];

  // Type-safe access to translations
  const searchPlaceholder = header('searchPlaceholder') as string;
  const startProcessing = common('startProcessing') as string;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {query ? `Search Results for "${query}"` : 'Search Tools'}
          </h1>
          <p className="text-gray-600 mt-1">
            {query
              ? `Found ${searchResults.length} tool${searchResults.length !== 1 ? 's' : ''} matching your search`
              : 'Browse and search our complete collection of free online tools'}
          </p>
        </div>

        {/* Search Form */}
        <div className="mb-8">
          <form action={`/${locale}/search`} method="GET" className="relative max-w-3xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              name="q"
              value={query}
              placeholder={searchPlaceholder}
              className="w-full pl-12 pr-16 py-4 text-lg bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              aria-label={searchPlaceholder}
              autoFocus
            />
            {query && (
              <button
                type="submit"
                name="q"
                value=""
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 hidden sm:block"
              aria-label="Search"
            >
              <Button size="sm" className="px-4">
                {startProcessing}
              </Button>
            </button>
          </form>
          {query && (
            <p className="mt-2 text-sm text-gray-500">
              Showing results for <strong>"{query}"</strong>
            </p>
          )}
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchResults.length > 0 ? (
            searchResults.map(tool => (
              <ToolCard key={tool.id} tool={tool} locale={locale} />
            ))
          ) : (
            <div className="col-span-full text-center py-16">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" aria-hidden="true" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {query ? 'No tools found' : 'Start searching to find tools'}
              </h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {query
                  ? `No tools match "${query}". Try different keywords or browse all tools.`
                  : 'Enter a keyword above to search our collection of free online tools.'}
              </p>
              {query && (
                <Link href="/tools">
                  <Button variant="secondary" className="gap-2">
                    View All Tools
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Quick Links */}
        {!query && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { id: 'image', label: 'Image Tools', href: '/tools/image', icon: 'Image' },
                { id: 'pdf', label: 'PDF & Documents', href: '/tools/pdf', icon: 'FileText' },
                { id: 'video', label: 'Video & Audio', href: '/tools/video', icon: 'Video' },
                { id: 'ocr', label: 'OCR & Text', href: '/tools/ocr', icon: 'ScanText' },
                { id: 'developer', label: 'Developer Tools', href: '/tools/developer', icon: 'Code' },
                { id: 'calculators', label: 'Calculators', href: '/tools/calculators', icon: 'Calculator' },
                { id: 'productivity', label: 'Productivity', href: '/tools/productivity', icon: 'Zap' },
              ].map(cat => (
                <Link
                  key={cat.id}
                  href={cat.href as any}
                  className="p-6 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:shadow-md transition-all text-center"
                >
                  <div className="h-12 w-12 mx-auto mb-3 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                    {/* Icon placeholder */}
                    <span className="text-lg font-medium">{cat.label.charAt(0)}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">{cat.label}</h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}