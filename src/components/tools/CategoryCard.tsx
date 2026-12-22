'use client';

import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Category } from '@/types';
import { renderIcon } from '@/lib/icons';
import { Link } from '@/lib/i18n/navigation';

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
  const iconBg = categoryColors[category.id] || 'bg-gradient-to-br from-brand-500 to-brand-600';

  // Use the routing config to generate proper localized URLs via route key
  const routeKey = `/tools/${category.id}`;

  return (
    <Link
      href={routeKey as any}
      className="group"
      aria-label={`${name} - ${description}`}
    >
      <Card
        variant="outlined"
        padding="lg"
        className="h-full card-interactive text-center group relative overflow-hidden bg-slate-900/80 border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/80"
      >
        <div className="relative z-10">
          <div className={`
            mx-auto mb-4 h-14 w-14 rounded-2xl flex items-center justify-center
            ${iconBg} group-hover:scale-110 transition-transform duration-300 shadow-lg
          `}>
            {renderIcon(category.icon, 'h-7 w-7 text-white')}
          </div>
          <h3 className="font-semibold text-white group-hover:text-indigo-300 transition-colors mb-2">
            {name}
          </h3>
          <p className="text-sm text-slate-400 mb-4">{description}</p>
          {toolCount !== undefined && (
            <span className="text-xs text-slate-500 mb-3 block">
              {toolCount} {toolCount === 1 ? t.tool : t.tools}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-medium text-indigo-400 group-hover:underline">
            {t.viewAll || 'View all'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Card>
    </Link>
  );
}