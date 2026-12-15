import { Metadata } from 'next';
import { routing } from '@/lib/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { siteConfig, categories, tools } from '@/config';
import { ToolCard } from '@/components/tools/ToolCard';
import { CategoryCard } from '@/components/tools/CategoryCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LayoutDashboard, Shield, Zap, Globe, CheckCircle, ArrowRight, Search, Sparkles, BarChart3, Lock, EyeOff, Server } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';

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

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const common = await getTranslations({ locale, namespace: 'common' });
  const header = await getTranslations({ locale, namespace: 'header' });

  const featuredTools = tools.filter(tool => tool.featured && !tool.isStudio);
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
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white py-16 lg:py-28" aria-labelledby="hero-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Background decorative elements */}
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-200/50 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-100/50 rounded-full blur-3xl" />
          </div>

          <div className="text-center max-w-4xl mx-auto relative z-10">
            <Badge variant="info" className="mb-6 inline-flex" dot>
              <span className="text-xs font-medium">{common('new') || 'New'}</span>
              {homeT.hero.trustedBy}
            </Badge>
            <h1 id="hero-title" className="text-display-xl font-bold text-foreground tracking-tight mb-6 text-balance">
              {homeT.hero.title}
            </h1>
            <p className="text-body-lg sm:text-display-sm text-foreground-muted mb-8 max-w-2xl mx-auto text-balance">
              {homeT.hero.subtitle}
            </p>
            <p className="text-foreground-muted mb-10 max-w-2xl mx-auto text-balance">
              {homeT.hero.description}
            </p>

            {/* Real-time Search Box */}
            <div className="relative max-w-xl mx-auto mb-10">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-foreground-muted" aria-hidden="true" />
              <Link
                href="/search"
                className="block w-full pl-12 pr-4 py-4 text-base bg-white border border-border rounded-xl shadow-sm hover:shadow-md focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all"
              >
                <span className="text-foreground-muted">{header('searchPlaceholder')}</span>
              </Link>
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 hidden xs:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-foreground-muted bg-surface-100 rounded border border-border">
                <span>⌘</span> K
              </kbd>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                <Link href="/tools" className="flex items-center gap-2">
                  {homeT.hero.ctaPrimary}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="secondary" size="lg" className="w-full sm:w-auto gap-2">
                <Link href="/image-studio" className="flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  {homeT.hero.ctaSecondary}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24" aria-labelledby="features-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4 inline-flex" dot>
              <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
              {homeT.features.title}
            </Badge>
            <h2 id="features-title" className="text-display-lg font-bold text-foreground mb-4">
              Built for creators, developers &amp; teams
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {homeT.features.items.map((feature, index) => (
              <Card key={index} variant="outlined" padding="lg" className="h-full card-interactive">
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

      {/* Categories Section */}
      <section className="py-16 lg:py-24 bg-surface-50" aria-labelledby="categories-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 id="categories-title" className="text-display-lg font-bold text-foreground">
                {homeT.categories.title}
              </h2>
              <p className="text-foreground-muted mt-1">Explore tools organized by category</p>
            </div>
            <Button variant="ghost" className="gap-2">
              <Link href="/categories" className="flex items-center gap-2">
                {homeT.categories.viewAll}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => (
              <CategoryCard key={category.id} category={category} locale={locale} toolCount={tools.filter(t => t.category === category.id).length} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Tools Section */}
      <section className="py-16 lg:py-24" aria-labelledby="popular-tools-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 id="popular-tools-title" className="text-display-lg font-bold text-foreground">
                {homeT.popularTools.title}
              </h2>
              <p className="text-foreground-muted mt-1">Most used tools by our community</p>
            </div>
            <Button variant="ghost" className="gap-2">
              <Link href="/tools" className="flex items-center gap-2">
                {homeT.popularTools.viewAll}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} locale={locale} featured />
            ))}
          </div>
        </div>
      </section>

      {/* Image Studio Section */}
      {imageStudioTool && (
        <section className="py-16 lg:py-24 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--color-brand-600) 0%, var(--color-brand-700) 100%)' }} aria-labelledby="image-studio-title">
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-400/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl" />
          </div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="outline" className="mb-4 inline-flex" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}>
                  <Zap className="h-3 w-3 mr-1" aria-hidden="true" />
                  {common('featured') || 'Featured'}
                </Badge>
                <h2 id="image-studio-title" className="text-display-lg font-bold text-white mb-4">
                  {homeT.imageStudio.title}
                </h2>
                <p className="text-brand-100 text-body-lg mb-8 max-w-xl">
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
                  <Link href="/image-studio" className="flex items-center gap-2">
                    {homeT.imageStudio.cta}
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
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

      {/* Privacy Section */}
      <section className="py-16 lg:py-24 bg-surface-50" aria-labelledby="privacy-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <Badge variant="outline" className="mb-4 inline-flex" dot>
                <Shield className="h-3 w-3 mr-1" aria-hidden="true" />
                {homeT.privacy.localProcessing}
              </Badge>
              <h2 id="privacy-title" className="text-display-lg font-bold text-foreground mb-4">
                {homeT.privacy.title}
              </h2>
              <p className="text-foreground-muted text-body-lg mb-8 max-w-xl">
                {homeT.privacy.description}
              </p>
              <div className="grid sm:grid-cols-2 gap-4 justify-center lg:justify-start">
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.localProcessing}</p>
                    <p className="text-sm text-foreground-muted">Files processed in your browser</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Globe className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.httpsOnly}</p>
                    <p className="text-sm text-foreground-muted">End-to-end encryption</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.noTracking}</p>
                    <p className="text-sm text-foreground-muted">No analytics on file content</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                  <div className="h-10 w-10 rounded-lg bg-success-100 text-success-600 flex items-center justify-center flex-shrink-0">
                    <Server className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{homeT.privacy.noStorage}</p>
                    <p className="text-sm text-foreground-muted">Zero server-side retention</p>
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
                  <p className="text-foreground font-medium text-lg">Privacy First</p>
                  <p className="text-foreground-muted text-sm mt-1">Your files, your device</p>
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
            <h2 id="faq-title" className="text-display-lg font-bold text-foreground">
              {homeT.faq.title}
            </h2>
            <p className="text-foreground-muted mt-2">Everything you need to know about Toolora</p>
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
          <h2 id="cta-title" className="text-display-lg font-bold mb-4">
            Ready to get started?
          </h2>
          <p className="text-foreground-muted/80 text-body-lg mb-8 max-w-xl mx-auto">
            Join thousands of creators, developers, and teams using Toolora daily. No account required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
              <Link href="/tools" className="flex items-center gap-2">
                {homeT.hero.ctaPrimary}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 border-background/30 hover:bg-background/10 text-background">
              <Link href="/image-studio" className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                {homeT.hero.ctaSecondary}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}