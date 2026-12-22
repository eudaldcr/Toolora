'use client';

import { ArrowRight, LayoutDashboard as LayoutDashboardIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tool } from '@/types';
import { useTranslations } from 'next-intl';
import { renderIcon } from '@/lib/icons';
import { Link } from '@/lib/i18n/navigation';

const categoryIconBg: Record<string, string> = {
  image: 'bg-gradient-to-br from-indigo-500 to-purple-600',
  pdf: 'bg-gradient-to-br from-rose-500 to-red-600',
  video: 'bg-gradient-to-br from-violet-500 to-fuchsia-600',
  ocr: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  text: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  developer: 'bg-gradient-to-br from-violet-500 to-indigo-600',
  calculators: 'bg-gradient-to-br from-amber-500 to-orange-600',
  productivity: 'bg-gradient-to-br from-cyan-500 to-blue-600',
};

interface ToolCardProps {
  tool: Tool;
  locale: string;
  featured?: boolean;
}

export function ToolCard({ tool, locale, featured = false }: ToolCardProps) {
  const t = useTranslations('common');
  const name = tool.name[locale as keyof typeof tool.name] || tool.name.en;
  const description = tool.description[locale as keyof typeof tool.description] || tool.description.en;
  const iconBg = categoryIconBg[tool.category] || 'bg-gradient-to-br from-brand-500 to-brand-600';

  // Use the tool.id as the route key (matches routing config)
  const routeKey = `/${tool.id}`;

  return (
    <Link
      href={routeKey as any}
      className="group"
      aria-label={`${name} - ${description}`}
      prefetch={false}
    >
      <Card
        variant="outlined"
        padding="none"
        className="h-full card-interactive transition-all duration-300 bg-slate-900/80 border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/80 rounded-2xl p-5 shadow-lg"
      >
        <div className="flex items-start gap-4">
          <div className={`
            flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center
            ${iconBg} group-hover:scale-105 transition-transform duration-300 shadow-lg
          `}>
            {tool.isStudio ? (
              <LayoutDashboardIcon className="h-6 w-6 text-white" aria-hidden="true" />
            ) : (
              renderIcon(tool.icon, 'h-6 w-6 text-white')
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-50 tracking-tight text-base">
                {name}
              </h3>
              {featured && (
                <Badge variant="primary" size="sm" dot>
                  {t('featured') || 'Featured'}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-300 leading-snug line-clamp-2">{description}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-800">
          <span className="text-sm font-medium text-indigo-400 group-hover:underline flex items-center gap-1">
            {t('startProcessing') || 'Start using'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Card>
    </Link>
  );
}