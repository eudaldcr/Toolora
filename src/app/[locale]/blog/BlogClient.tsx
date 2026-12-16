'use client';

import { ArrowRight, FileText, Calendar, Tag, ChevronLeft } from 'lucide-react';

const blogPosts = [
  {
    slug: 'welcome-to-toolora',
    title: { en: 'Welcome to Toolora', es: 'Bienvenidos a Toolora' },
    excerpt: { en: 'Introducing Toolora: free, fast, privacy-first online tools for everyone.', es: 'Presentamos Toolora: herramientas online gratuitas, rápidas y enfocadas en la privacidad para todos.' },
    date: '2025-01-15',
    tags: [{ en: 'Announcement', es: 'Anuncio' }, { en: 'Launch', es: 'Lanzamiento' }],
  },
  {
    slug: 'image-optimization-guide',
    title: { en: 'Complete Guide to Image Optimization', es: 'Guía Completa de Optimización de Imágenes' },
    excerpt: { en: 'Learn how to optimize images for web performance without losing quality.', es: 'Aprende a optimizar imágenes para rendimiento web sin perder calidad.' },
    date: '2025-01-20',
    tags: [{ en: 'Images', es: 'Imágenes' }, { en: 'Web Performance', es: 'Rendimiento Web' }, { en: 'Tutorial', es: 'Tutorial' }],
  },
  {
    slug: 'pdf-workflow-tips',
    title: { en: '5 PDF Workflow Tips for Productivity', es: '5 Consejos de Flujo de Trabajo PDF para Productividad' },
    excerpt: { en: 'Master PDF merging, splitting, and organization with these pro tips.', es: 'Domina la combinación, división y organización de PDFs con estos consejos.' },
    date: '2025-02-01',
    tags: [{ en: 'PDF', es: 'PDF' }, { en: 'Productivity', es: 'Productividad' }, { en: 'Tips', es: 'Consejos' }],
  },
];

interface BlogTranslations {
  title: string;
  subtitle: string;
  morePosts: string;
  tryTools: string;
}

interface CommonTranslations {
  viewAll: string;
}

interface BlogClientProps {
  locale: string;
  blogTranslations: BlogTranslations;
  commonTranslations: CommonTranslations;
}

export function BlogClient({ locale, blogTranslations, commonTranslations }: BlogClientProps) {
  const t = blogTranslations;
  const common = commonTranslations;

  const formatDate = (dateStr: string, loc: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(loc === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <a
          href={`/${locale}`}
          className="inline-flex items-center gap-2 text-sm text-foreground-muted hover:text-foreground mb-8"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </a>

        <header className="mb-12 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight mb-4">
            {t.title}
          </h1>
          <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
            {t.subtitle}
          </p>
        </header>

        <div className="space-y-8">
          {blogPosts.map(post => (
            <article
              key={post.slug}
              className="bg-background border border-border rounded-2xl p-6 lg:p-8 hover:shadow-lg hover:border-brand-300 transition-all duration-300"
            >
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Calendar className="h-4 w-4 text-foreground-muted" />
                <time className="text-sm text-foreground-muted" dateTime={post.date}>
                  {formatDate(post.date, locale)}
                </time>
                {post.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs font-medium bg-brand-50 text-brand-700 rounded-full border border-brand-100">
                    {tag[locale as keyof typeof tag] || tag.en}
                  </span>
                ))}
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                {post.title[locale as keyof typeof post.title] || post.title.en}
              </h2>
              <p className="text-foreground-muted mb-4 leading-relaxed">
                {post.excerpt[locale as keyof typeof post.excerpt] || post.excerpt.en}
              </p>
              <button
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
                onClick={() => alert('Blog post page coming soon!')}
              >
                {common.viewAll || 'Read more'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-foreground-muted mb-4">
            {t.morePosts || 'More posts coming soon. Check back later!'}
          </p>
          <a href={`/${locale}/tools`} className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {t.tryTools || 'Try our tools'}
          </a>
        </div>
      </div>
    </div>
  );
}