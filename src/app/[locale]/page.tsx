import { Metadata } from 'next';
import { Suspense } from 'react';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/lib/i18n/navigation';
import { siteConfig, categories, tools } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LayoutDashboard, Shield, ArrowRight, Search, Sparkles, Zap, FileText, Code, Calculator, Video, ScanText, Image as ImageIcon } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

interface HomeTranslations {
  hero: {
    title: string;
    subtitle: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trustedBy: string;
  };
  popularTools: {
    title: string;
    viewAll: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    title: t('defaultTitle'),
    description: t('defaultDescription'),
    alternates: {
      canonical: `https://toolora.com/${locale}`,
      languages: {
        en: 'https://toolora.com/en',
        es: 'https://toolora.com/es',
        'x-default': 'https://toolora.com/en',
      },
    },
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: `https://toolora.com/${locale}`,
      locale,
      alternateLocale: ['en', 'es'],
    },
  };
}

const categoryTabData = [
  { id: 'all', label: { en: 'All', es: 'Todas' }, icon: LayoutDashboard },
  { id: 'image', label: { en: 'Images', es: 'Imágenes' }, icon: ImageIcon },
  { id: 'pdf', label: { en: 'PDF & Docs', es: 'PDF y Docs' }, icon: FileText },
  { id: 'video', label: { en: 'Video & Audio', es: 'Vídeo y Audio' }, icon: Video },
  { id: 'ocr', label: { en: 'OCR & Text', es: 'OCR y Texto' }, icon: ScanText },
  { id: 'developer', label: { en: 'Developer', es: 'Desarrollador' }, icon: Code },
  { id: 'calculators', label: { en: 'Calculators', es: 'Calculadoras' }, icon: Calculator },
  { id: 'productivity', label: { en: 'Productivity', es: 'Productividad' }, icon: Zap },
];

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const commonFn = await getTranslations({ locale, namespace: 'common' });
  const common = {
    tool: commonFn('tool'),
    tools: commonFn('tools'),
    viewAll: commonFn('viewAll'),
    new: commonFn('new'),
    featured: commonFn('featured'),
  };
  const headerFn = await getTranslations({ locale, namespace: 'header' });
  const header = {
    searchPlaceholder: headerFn('searchPlaceholder'),
  };

  const toolsHref = getPathname({ locale, href: '/tools' });
  const imageStudioHref = getPathname({ locale, href: '/image-studio' });
  const categoriesHref = getPathname({ locale, href: '/categories' });
  const searchHref = getPathname({ locale, href: '/search' });

  const featuredTools = tools.filter(tool => tool.featured && !tool.isStudio);
  const allTools = tools.filter(tool => !tool.isStudio);
  const imageStudioTool = tools.find(tool => tool.isStudio);

  const homeT = {
    hero: {
      title: t('hero.title'),
      subtitle: t('hero.subtitle'),
      description: t('hero.description'),
      ctaPrimary: t('hero.ctaPrimary'),
      ctaSecondary: t('hero.ctaSecondary'),
      trustedBy: t('hero.trustedBy'),
    },
    popularTools: {
      title: t('popularTools.title'),
      viewAll: t('popularTools.viewAll'),
    },
  } as HomeTranslations;

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {/* Compact Hero Section - ~160px max height */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 30%, #0f172a 100%)' }} aria-labelledby="hero-title">
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          {/* Hero Content - Compact */}
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="outline" className="mb-4 inline-flex bg-white/10 border-white/20 text-white/80 backdrop-blur-sm" dot>
              <span className="text-xs font-medium text-white/80">{common.new || 'New'}</span>
              <span className="text-white/70">{homeT.hero.trustedBy}</span>
            </Badge>
            <h1 id="hero-title" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-3 text-balance leading-tight">
              {homeT.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-white/70 mb-6 max-w-2xl mx-auto text-balance leading-relaxed">
              {homeT.hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button size="lg" className="w-full sm:w-auto gap-2 bg-white text-slate-900 hover:bg-white/90 shadow-xl shadow-white/10">
                <a href={toolsHref} className="flex items-center gap-2">
                  {homeT.hero.ctaPrimary}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </Button>
              <Button variant="ghost" size="lg" className="w-full sm:w-auto gap-2 border-white/20 text-white hover:bg-white/10 hover:border-white/30">
                <a href={imageStudioHref} className="flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  {homeT.hero.ctaSecondary}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Section - Main focus (80% of screen) */}
      <section className="relative z-20 -mt-4" aria-labelledby="tools-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
          {/* Search + Category Filter Bar */}
          <div className="mb-8">
            {/* Real-time Search Box */}
            <div className="relative max-w-3xl mx-auto mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" aria-hidden="true" />
              <a
                href={searchHref}
                className="block w-full pl-12 pr-4 py-3.5 text-base bg-slate-900/80 border border-slate-800 rounded-xl backdrop-blur-sm hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all text-slate-100 placeholder:text-slate-500 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-transparent"
              >
                <span className="text-slate-400">{header.searchPlaceholder}</span>
              </a>
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 hidden xs:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-800/50 rounded border border-slate-700">
                <span>⌘</span> K
              </kbd>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Filter tools by category">
              {categoryTabData.map((tab) => {
                const Icon = tab.icon;
                const tabLabel = tab.label[locale as keyof typeof tab.label] || tab.label.en;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={tab.id === 'all'}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                      ${tab.id === 'all'
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white hover:border-slate-700'}
                    `}
                  >
                    <Icon className="h-4 w-4 inline mr-1.5" aria-hidden="true" />
                    {tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tools Grid */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 id="tools-title" className="text-2xl sm:text-3xl font-bold text-white">
                {homeT.popularTools.title}
              </h2>
              <p className="text-slate-400 mt-0.5">{allTools.length} {homeT.popularTools.viewAll}</p>
            </div>
            <Button variant="ghost" className="gap-2 text-slate-400 hover:text-white">
              <a href={toolsHref} className="flex items-center gap-2">
                {homeT.popularTools.viewAll}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <Suspense fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="animate-pulse h-56 bg-slate-900/50 border border-slate-800 rounded-2xl" />
              ))}
            </div>
          }>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {allTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} locale={locale} featured={tool.featured} />
              ))}
            </div>
          </Suspense>

          {/* Quick CTA to Image Studio */}
          {imageStudioTool && (
            <div className="mt-12 relative rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-slate-950 border border-indigo-500/20">
              <div className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
                <div className="grid lg:grid-cols-2 gap-8 items-center">
                  <div>
                    <Badge variant="outline" className="mb-4 inline-flex bg-white/10 border-white/20 text-white/80" dot>
                      <Zap className="h-3 w-3 mr-1" aria-hidden="true" />
                      {common.featured || 'Featured'}
                    </Badge>
                    <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3">
                      {t('imageStudio.title')}
                    </h2>
                    <p className="text-indigo-100 text-base mb-6 max-w-xl">
                      {t('imageStudio.description')}
                    </p>
                    <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
                      <a href={imageStudioHref} className="flex items-center gap-2">
                        {t('imageStudio.cta')}
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                  <div className="relative hidden lg:block">
                    <div className="aspect-video rounded-xl bg-slate-900/50 border border-indigo-500/20 flex items-center justify-center overflow-hidden">
                      <div className="text-center p-8">
                        <LayoutDashboard className="h-20 w-20 text-indigo-400 mx-auto mb-3" aria-hidden="true" />
                        <p className="text-indigo-200 font-medium">Image Studio</p>
                        <p className="text-indigo-500 text-sm mt-1">Batch processing with presets</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Minimal footer CTA */}
      <section className="py-10 lg:py-14 bg-slate-900/80 border-t border-slate-800" aria-labelledby="cta-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-title" className="text-2xl lg:text-3xl font-bold text-white mb-3">
            {locale === 'es' ? '¿Listo para empezar?' : 'Ready to get started?'}
          </h2>
          <p className="text-slate-400 text-base mb-6 max-w-xl mx-auto">
            {locale === 'es' ? 'Únete a miles de creadores y desarrolladores que usan Toolora a diario. Sin cuenta requerida.' : 'Join thousands of creators and developers using Toolora daily. No account required.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
              <a href={toolsHref} className="flex items-center gap-2">
                {homeT.hero.ctaPrimary}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </Button>
            <Button size="lg" variant="ghost" className="w-full sm:w-auto gap-2 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-600 hover:text-white">
              <a href={imageStudioHref} className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                {homeT.hero.ctaSecondary}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}