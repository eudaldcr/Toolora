'use client';

import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Category } from '@/types';
import { renderIcon } from '@/lib/icons';

const categoryColors: Record<string, string> = {
  image: 'bg-gradient-to-br from-pink-500 to-rose-500',
  pdf: 'bg-gradient-to-br from-red-500 to-orange-500',
  text: 'bg-gradient-to-br from-blue-500 to-cyan-500',
  developer: 'bg-gradient-to-br from-violet-500 to-purple-500',
  calculators: 'bg-gradient-to-br from-emerald-500 to-teal-500',
  productivity: 'bg-gradient-to-br from-amber-500 to-yellow-500',
};

interface CategoryCardProps {
  category: Category;
  locale: string;
  toolCount?: number;
  commonTranslations: {
    tool: string;
    tools: string;
    viewAll: string;
  };
}

export function CategoryCard({ category, locale, toolCount, commonTranslations }: CategoryCardProps) {
  const t = commonTranslations;
  const name = category.name[locale as keyof typeof category.name] || category.name.en;
  const description = category.description[locale as keyof typeof category.description] || category.description.en;
  const href = category.href[locale as keyof typeof category.href] || category.href.en;
  const iconBg = categoryColors[category.id] || 'bg-gradient-to-br from-brand-500 to-brand-600';

  return (
    <a
      href={`/${locale}${href}`}
      className="group"
      aria-label={`${name} - ${description}`}
    >
      <Card
        variant="outlined"
        padding="lg"
        className="h-full card-interactive text-center group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-brand-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />
        <div className="relative z-10">
          <div className={`
            mx-auto mb-4 h-14 w-14 rounded-2xl flex items-center justify-center
            ${iconBg} group-hover:scale-110 transition-transform duration-300 shadow-lg
          `}>
            {renderIcon(category.icon, 'h-7 w-7 text-white')}
          </div>
          <h3 className="font-semibold text-foreground group-hover:text-brand-600 transition-colors mb-2">
            {name}
          </h3>
          <p className="text-sm text-foreground-muted mb-4">{description}</p>
          {toolCount !== undefined && (
            <span className="text-xs text-foreground-muted mb-3 block">
              {toolCount} {toolCount === 1 ? t.tool : t.tools}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:underline">
            {t.viewAll || 'View all'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Card>
    </a>
  );
}