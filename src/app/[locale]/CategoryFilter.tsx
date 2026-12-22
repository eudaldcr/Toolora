'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Image, FileText, Video, ScanText, Code, Calculator, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';

const categoryTabData = [
  { id: 'all', label: { en: 'All', es: 'Todas' }, icon: LayoutDashboard },
  { id: 'image', label: { en: 'Images', es: 'Imágenes' }, icon: Image },
  { id: 'pdf', label: { en: 'PDF & Docs', es: 'PDF y Docs' }, icon: FileText },
  { id: 'video', label: { en: 'Video & Audio', es: 'Vídeo y Audio' }, icon: Video },
  { id: 'ocr', label: { en: 'OCR & Text', es: 'OCR y Texto' }, icon: ScanText },
  { id: 'developer', label: { en: 'Developer', es: 'Desarrollador' }, icon: Code },
  { id: 'calculators', label: { en: 'Calculators', es: 'Calculadoras' }, icon: Calculator },
  { id: 'productivity', label: { en: 'Productivity', es: 'Productividad' }, icon: Zap },
];

export function CategoryFilter({
  locale,
  tools,
  className = ''
}: {
  locale: string;
  tools: any[];
  className?: string;
}) {
  const t = useTranslations('common');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [mounted, setMounted] = useState(false);

  // Initialize from URL on mount
  useEffect(() => {
    setMounted(true);
    const category = searchParams.get('category');
    if (category && categoryTabData.some(tab => tab.id === category)) {
      setActiveCategory(category);
    }
  }, [searchParams]);

  // Update URL when category changes
  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId === 'all') {
      params.delete('category');
    } else {
      params.set('category', categoryId);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!mounted) {
    return (
      <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`} role="tablist" aria-label="Filter tools by category">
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
              disabled
            >
              <Icon className="h-4 w-4 inline mr-1.5" aria-hidden="true" />
              {tabLabel}
            </button>
          );
        })}
      </div>
    );
  }

  // Filter tools based on active category
  const filteredTools = activeCategory === 'all'
    ? tools
    : tools.filter(tool => tool.category === activeCategory);

  return (
    <>
      <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`} role="tablist" aria-label="Filter tools by category">
        {categoryTabData.map((tab) => {
          const Icon = tab.icon;
          const tabLabel = tab.label[locale as keyof typeof tab.label] || tab.label.en;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategoryChange(tab.id)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                ${isActive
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
      <div className="mt-4" data-category={activeCategory}>
        {filteredTools.map((tool) => (
          <div key={tool.id} className="tool-card-wrapper">
            {/* ToolCard will be rendered by parent */}
          </div>
        ))}
      </div>
    </>
  );
}

// Client wrapper component that handles the filtering logic
export function CategoryFilterWrapper({
  locale,
  tools,
  children
}: {
  locale: string;
  tools: any[];
  children: (filteredTools: any[]) => React.ReactNode;
}) {
  const t = useTranslations('common');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const category = searchParams.get('category');
    if (category && categoryTabData.some(tab => tab.id === category)) {
      setActiveCategory(category);
    }
  }, [searchParams]);

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    const params = new URLSearchParams(searchParams.toString());
    if (categoryId === 'all') {
      params.delete('category');
    } else {
      params.set('category', categoryId);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const filteredTools = activeCategory === 'all'
    ? tools
    : tools.filter(tool => tool.category === activeCategory);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="animate-pulse h-56 bg-slate-900/50 border border-slate-800 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8" role="tablist" aria-label="Filter tools by category">
        {categoryTabData.map((tab) => {
          const Icon = tab.icon;
          const tabLabel = tab.label[locale as keyof typeof tab.label] || tab.label.en;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategoryChange(tab.id)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                ${isActive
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
      {children(filteredTools)}
    </>
  );
}