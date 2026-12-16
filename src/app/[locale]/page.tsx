import { Metadata } from 'next';
import { Suspense } from 'react';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/lib/i18n/navigation';
import { siteConfig, categories, tools } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { CategoryCard } from '@/components/tools/CategoryCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LayoutDashboard, Shield, Globe, CheckCircle, ArrowRight, Search, Sparkles, BarChart3, Lock, EyeOff, Server, ChevronLeft, ChevronRight, Zap, FileText, Type, Code, Calculator, Video, ScanText, Image as ImageIcon } from 'lucide-react';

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
  features: {
    title: string;
    items: Array<{ title: string; description: string }>;
  };
  categories: {
    title: string;
    viewAll: string;
  };
  popularTools: {
    title: string;
    viewAll: string;
  };
  imageStudio: {
    title: string;
    description: string;
    features: string[];
    cta: string;
  };
  privacy: {
    title: string;
    description: string;
    localProcessing: string;
    httpsOnly: string;
    noTracking: string;
    noStorage: string;
  };
  faq: {
    title: string;
    items: Array<{ question: string; answer: string }>;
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

const categoryColors: Record<string, string> = {
  image: 'bg-gradient-to-br from-indigo-500 to-purple-600',
  pdf: 'bg-gradient-to-br from-rose-500 to-red-600',
  video: 'bg-gradient-to-br from-violet-500 to-fuchsia-600',
  ocr: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  text: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  developer: 'bg-gradient-to-br from-violet-500 to-indigo-600',
  calculators: 'bg-gradient-to-br from-amber-500 to-orange-600',
  productivity: 'bg-gradient-to-br from-cyan-500 to-blue-600',
};

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  image: ImageIcon,
  pdf: FileText,
  video: Video,
  ocr: ScanText,
  text: Type,
  developer: Code,
  calculators: Calculator,
  productivity: Zap,
};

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

  // Build homeT object - next-intl v4: call t() for each key, arrays need individual access
  const featuresItems = [
    { title: t('features.items.0.title'), description: t('features.items.0.description') },
    { title: t('features.items.1.title'), description: t('features.items.1.description') },
    { title: t('features.items.2.title'), description: t('features.items.2.description') },
    { title: t('features.items.3.title'), description: t('features.items.3.description') },
    { title: t('features.items.4.title'), description: t('features.items.4.description') },
    { title: t('features.items.5.title'), description: t('features.items.5.description') },
  ];
  const imageStudioFeatures = [
    t('imageStudio.features.0'),
    t('imageStudio.features.1'),
    t('imageStudio.features.2'),
    t('imageStudio.features.3'),
    t('imageStudio.features.4'),
    t('imageStudio.features.5'),
  ];
  const faqItems = [
    { question: t('faq.items.0.question'), answer: t('faq.items.0.answer') },
    { question: t('faq.items.1.question'), answer: t('faq.items.1.answer') },
    { question: t('faq.items.2.question'), answer: t('faq.items.2.answer') },
    { question: t('faq.items.3.question'), answer: t('faq.items.3.answer') },
    { question: t('faq.items.4.question'), answer: t('faq.items.4.answer') },
    { question: t('faq.items.5.question'), answer: t('faq.items.5.answer') },
  ];

  const homeT = {
    hero: {
      title: t('hero.title'),
      subtitle: t('hero.subtitle'),
      description: t('hero.description'),
      ctaPrimary: t('hero.ctaPrimary'),
      ctaSecondary: t('hero.ctaSecondary'),
      trustedBy: t('hero.trustedBy'),
    },
    features: {
      title: t('features.title'),
      items: featuresItems,
    },
    categories: {
      title: t('categories.title'),
      viewAll: t('categories.viewAll'),
    },
    popularTools: {
      title: t('popularTools.title'),
      viewAll: t('popularTools.viewAll'),
    },
    imageStudio: {
      title: t('imageStudio.title'),
      description: t('imageStudio.description'),
      features: imageStudioFeatures,
      cta: t('imageStudio.cta'),
    },
    privacy: {
      title: t('privacy.title'),
      description: t('privacy.description'),
      localProcessing: t('privacy.localProcessing'),
      httpsOnly: t('privacy.httpsOnly'),
      noTracking: t('privacy.noTracking'),
      noStorage: t('privacy.noStorage'),
    },
    faq: {
      title: t('faq.title'),
      items: faqItems,
    },
  } as HomeTranslations;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section - Compact with Gradient Background */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }} aria-labelledby="hero-title">
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Top Bar - Search + Filter Tabs */}
          <div className="mb-8">
            {/* Real-time Search Box */}
            <div className="relative max-w-2xl mx-auto mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/50" aria-hidden="true" />
              <a
                href={searchHref}
                className="block w-full pl-12 pr-4 py-4 text-base bg-white/10 border border-white/20 rounded-xl backdrop-blur-sm hover:bg-white/15 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-transparent transition-all text-white placeholder:text-white/50"
              >
                <span className="text-white/70">{header.searchPlaceholder}</span>
              </a>
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 hidden xs:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-white/50 bg-white/10 rounded border border-white/20">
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
                        ? 'bg-white/20 text-white border border-white/30 backdrop-blur-sm'
                        : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20'}
                    `}
                  >
                    <Icon className="h-4 w-4 inline mr-1.5" aria-hidden="true" />
                    {tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hero Content */}
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="outline" className="mb-6 inline-flex" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white', background: 'rgba(255,255,255,0.1)' }} dot>
              <span className="text-xs font-medium text-white/80">{common.new || 'New'}</span>
              <span className="text-white/80">{homeT.hero.trustedBy}</span>
            </Badge>
            <h1 id="hero-title" className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-6 text-balance leading-tight">
              {homeT.hero.title}
            </h1>
            <p className="text-lg sm:text-xl text-white/80 mb-6 max-w-2xl mx-auto text-balance leading-relaxed">
              {homeT.hero.subtitle}
            </p>
            <p className="text-white/60 mb-10 max-w-2xl mx-auto text-balance">
              {homeT.hero.description}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto gap-2 bg-white text-slate-900 hover:bg-white/90 shadow-xl shadow-white/10">
                <a href={toolsHref} className="flex items-center gap-2">
                  {homeT.hero.ctaPrimary}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </Button>
              <Button variant="ghost" size="lg" className="w-full sm:w-auto gap-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50">
                <a href={imageStudioHref} className="flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  {homeT.hero.ctaSecondary}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Grid - Above the fold, full grid of all tools */}
      <section className="py-12 lg:py-16 -mt-6 relative z-20" aria-labelledby="tools-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 id="tools-title" className="text-3xl font-bold text-foreground">
                {homeT.popularTools.title}
              </h2>
              <p className="text-foreground-muted mt-1">{homeT.popularTools.viewAll}</p>
            </div>
            <Button variant="ghost" className="gap-2">
              <a href={toolsHref} className="flex items-center gap-2">
                {homeT.popularTools.viewAll}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <Suspense fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="animate-pulse h-48 bg-surface-100 rounded-2xl" />
              ))}
            </div>
          }>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {allTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} locale={locale} featured={tool.featured} />
              ))}
            </div>
          </Suspense>
        </div>
      </section>

      {/* Image Studio Featured Section */}
      {imageStudioTool && (
        <section className="py-12 lg:py-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--color-brand-600) 0%, var(--color-brand-700) 100%)' }} aria-labelledby="image-studio-title">
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-400/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl" />
          </div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="outline" className="mb-4 inline-flex" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}>
                  <Zap className="h-3 w-3 mr-1" aria-hidden="true" />
                  {common.featured || 'Featured'}
                </Badge>
                <h2 id="image-studio-title" className="text-3xl lg:text-4xl font-bold text-white mb-4">
                  {homeT.imageStudio.title}
                </h2>
                <p className="text-brand-100 text-lg mb-8 max-w-xl">
                  {homeT.imageStudio.description}
                </p>
                <ul className="space-y-3 mb-8">
                  {homeT.imageStudio.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3 text-brand-100">
                      <CheckCircle className="h-5 w-5 text-green-300 flex-shrink-0" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
                  <a href={imageStudioHref} className="flex items-center gap-2">
                    {homeT.imageStudio.cta}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </a>
                </Button>
              </div>
              <div className="relative">
                <div className="aspect-video rounded-2xl bg-brand-900/50 border border-brand-700/50 flex items-center justify-center overflow-hidden">
                  <div className="text-center p-8">
                    <LayoutDashboard className="h-24 w-24 text-brand-300 mx-auto mb-4" aria-hidden="true" />
                    <p className="text-brand-200 font-medium">Image Studio Preview</p>
                    <p className="text-brand-400 text-sm mt-2">Batch processing with presets</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Toolora Section */}
      <section className="py-16 lg:py-24" aria-labelledby="features-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4 inline-flex" dot>
              <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
              {homeT.features.title}
            </Badge>
            <h2 id="features-title" className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              {locale === 'es' ? 'Diseñado para creadores, desarrolladores y equipos' : 'Built for creators, developers & teams'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {homeT.features.items.map((feature, index) => (
              <Card key={index} variant="outlined" padding="lg" className="h-full card-interactive bg-white/50 backdrop-blur-sm">
                <div className="h-12 w-12 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center mb-4">
                  <CheckCircle className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="text-heading-sm font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-foreground-muted">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="py-16 lg:py-24 bg-surface-50" aria-labelledby="privacy-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <Badge variant="outline" className="mb-4 inline-flex" dot>
                <Shield className="h-3 w-3 mr-1" aria-hidden="true" />
                {homeT.privacy.localProcessing}
              </Badge>
              <h2 id="privacy-title" className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                {homeT.privacy.title}
              </h2>
              <p className="text-foreground-muted text-lg mb-8 max-w-xl">
                {homeT.privacy.description}
              </p>
              <div className="grid sm:grid-cols-2 gap-4 justify-center lg:justify-start">
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.localProcessing}</p>
                    <p className="text-sm text-foreground-muted">{locale === 'es' ? 'Archivos procesados en tu navegador' : 'Files processed in your browser'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Globe className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.httpsOnly}</p>
                    <p className="text-sm text-foreground-muted">{locale === 'es' ? 'Cifrado de extremo a extremo' : 'End-to-end encryption'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.noTracking}</p>
                    <p className="text-sm text-foreground-muted">{locale === 'es' ? 'Sin análisis en contenido de archivos' : 'No analytics on file content'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Server className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.noStorage}</p>
                    <p className="text-sm text-foreground-muted">{locale === 'es' ? 'Cero retención en servidor' : 'Zero server-side retention'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-background border border-border flex items-center justify-center p-8 shadow-xl">
                <div className="text-center">
                  <div className="relative inline-block mb-4">
                    <div className="absolute -inset-4 bg-gradient-to-r from-brand-500 to-violet-500 rounded-full blur-2xl opacity-20" aria-hidden="true" />
                    <Shield className="h-16 w-16 text-brand-600 mx-auto relative" aria-hidden="true" />
                  </div>
                  <p className="text-foreground font-medium text-lg">{locale === 'es' ? 'Privacidad Ante Todo' : 'Privacy First'}</p>
                  <p className="text-foreground-muted text-sm mt-1">{locale === 'es' ? 'Tus archivos, tu dispositivo' : 'Your files, your device'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 lg:py-24" aria-labelledby="faq-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="faq-title" className="text-3xl lg:text-4xl font-bold text-foreground">
              {homeT.faq.title}
            </h2>
            <p className="text-foreground-muted mt-2">{locale === 'es' ? 'Todo lo que necesitas saber sobre Toolora' : 'Everything you need to know about Toolora'}</p>
          </div>
          <div className="space-y-4">
            {homeT.faq.items.map((faq, index) => (
              <details key={index} className="group bg-background border border-border rounded-xl overflow-hidden card-interactive">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <h3 className="text-heading-sm font-medium text-foreground pr-4">{faq.question}</h3>
                  <ArrowRight className="h-5 w-5 text-foreground-muted group-open:rotate-90 transition-transform duration-200" aria-hidden="true" />
                </summary>
                <div className="px-6 pb-6 border-t border-border">
                  <p className="text-foreground-muted">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 lg:py-24 bg-foreground text-background" aria-labelledby="cta-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-title" className="text-3xl lg:text-4xl font-bold mb-4">
            {locale === 'es' ? '¿Listo para empezar?' : 'Ready to get started?'}
          </h2>
          <p className="text-foreground-muted/80 text-lg mb-8 max-w-xl mx-auto">
            {locale === 'es' ? 'Únete a miles de creadores, desarrolladores y equipos que usan Toolora a diario. Sin cuenta requerida.' : 'Join thousands of creators, developers, and teams using Toolora daily. No account required.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
              <a href={toolsHref} className="flex items-center gap-2">
                {homeT.hero.ctaPrimary}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 border-background/30 hover:bg-background/10 text-background">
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