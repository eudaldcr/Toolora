'use client';

import { Link } from '@/lib/i18n/navigation';
import { ArrowRight, LayoutDashboard as LayoutDashboardIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tool } from '@/types';
import { useTranslations } from 'next-intl';
import { renderIcon } from '@/lib/icons';

interface ToolCardProps {
  tool: Tool;
  locale: string;
  featured?: boolean;
}

export function ToolCard({ tool, locale, featured = false }: ToolCardProps) {
  const t = useTranslations('common');
  const name = tool.name[locale as keyof typeof tool.name] || tool.name.en;
  const description = tool.description[locale as keyof typeof tool.description] || tool.description.en;
  const href = tool.href[locale as keyof typeof tool.href] || tool.href.en;

  return (
    <Link
      href={href as any}
      className="group"
      aria-label={`${name} - ${description}`}
    >
      <Card
        variant="outlined"
        padding="md"
        className="h-full card-interactive transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-brand-300"
      >
        <div className="flex items-start gap-4">
          <div className={`
            flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center
            ${featured ? 'bg-brand-100 text-brand-600' : 'bg-surface-100 text-surface-600'}
            group-hover:scale-105 transition-transform duration-300
          `}>
            {tool.isStudio ? (
              <LayoutDashboardIcon className="h-6 w-6" aria-hidden="true" />
            ) : (
              renderIcon(tool.icon, 'h-6 w-6')
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-foreground group-hover:text-brand-600 transition-colors">
                {name}
              </h3>
              {featured && (
                <Badge variant="primary" size="sm" dot>
                  {t('featured') || 'Featured'}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-foreground-muted line-clamp-2">{description}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between pt-4 border-t border-border">
          <span className="text-sm font-medium text-brand-600 group-hover:underline flex items-center gap-1">
            {t('startProcessing') || 'Start using'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Card>
    </Link>
  );
}