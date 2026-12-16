'use client';

import { ReactNode, useState, useCallback } from 'react';
import { ChevronRight, Download, CheckCircle, Loader2, X, Info, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';

export interface MetricItem {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface CommonTranslations {
  privacyNotice: string;
  filesProcessed: string;
  cancelled: string;
  cancel: string;
  download: string;
  error: string;
  complete: string;
}

interface WorkspaceLayoutProps {
  title: string;
  subtitle: string;
  breadcrumbs: BreadcrumbItem[];
  children: ReactNode;
  sidebar?: ReactNode;
  headerActions?: ReactNode;
  showPrivacyNotice?: boolean;
  locale: string;
  commonTranslations: CommonTranslations;
}

interface ProcessingState {
  isProcessing: boolean;
  progress: number;
  currentFile?: string;
  processedCount: number;
  totalCount: number;
  cancelled?: boolean;
}

interface DownloadFeedback {
  show: boolean;
  type: 'success' | 'error' | 'zip';
  message: string;
  count?: number;
}

export function WorkspaceLayout({
  title,
  subtitle,
  breadcrumbs,
  children,
  sidebar,
  headerActions,
  showPrivacyNotice = true,
  locale,
  commonTranslations,
}: WorkspaceLayoutProps) {
  const t = commonTranslations;
  const [downloadFeedback, setDownloadFeedback] = useState<DownloadFeedback>({
    show: false,
    type: 'success',
    message: '',
  });

  const showDownloadFeedback = useCallback((type: DownloadFeedback['type'], message: string, count?: number) => {
    setDownloadFeedback({ show: true, type, message, count });
    setTimeout(() => setDownloadFeedback({ show: false, type: 'success', message: '' }), 4000);
  }, []);

  const hideDownloadFeedback = useCallback(() => {
    setDownloadFeedback({ show: false, type: 'success', message: '' });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50" data-workspace-layout>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 h-10 text-sm" aria-label="Breadcrumb">
            <a href={`/${locale}`} className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors">
              <span className="font-medium">Toolora</span>
              <ChevronRight className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
            </a>
            {breadcrumbs.map((item, index) => (
              <span key={item.label} className="flex items-center gap-1.5">
                {item.href ? (
                  <a
                    href={`/${locale}${item.href}`}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {item.label}
                  </a>
                ) : (
                  <span className="font-medium text-gray-900" aria-current={item.current ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
                {index < breadcrumbs.length - 1 && (
                  <ChevronRight className="h-3 w-3 text-gray-300 flex-shrink-0" aria-hidden="true" />
                )}
              </span>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h1>
          <p className="text-gray-600 mt-1 max-w-2xl">{subtitle}</p>
        </div>

        {headerActions && (
          <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
            <div>{headerActions}</div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            {sidebar}
          </div>

          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {children}
          </div>
        </div>

        {showPrivacyNotice && (
          <div className="mt-12 p-6 bg-indigo-50 rounded-xl border border-indigo-100" data-privacy-notice>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5 p-2 bg-indigo-100 rounded-lg">
                <Info className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-semibold text-indigo-900 mb-1 flex items-center gap-2">
                  <span className="text-sm bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Privacy First</span>
                  {t.privacyNotice}
                </h3>
                <p className="text-indigo-700 text-sm">Your files are processed locally in your browser. No uploads to our servers.</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {downloadFeedback.show && (
        <div
          className={cn(
            'fixed bottom-6 right-6 z-50 animate-slide-up flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border',
            'max-w-sm',
            downloadFeedback.type === 'success' && 'bg-green-50 border-green-200',
            downloadFeedback.type === 'error' && 'bg-red-50 border-red-200',
            downloadFeedback.type === 'zip' && 'bg-indigo-50 border-indigo-200'
          )}
          role="alert"
          aria-live="polite"
        >
          <div className={cn(
            'flex-shrink-0 p-1.5 rounded-lg',
            downloadFeedback.type === 'success' && 'bg-green-100 text-green-600',
            downloadFeedback.type === 'error' && 'bg-red-100 text-red-600',
            downloadFeedback.type === 'zip' && 'bg-indigo-100 text-indigo-600'
          )}>
            {downloadFeedback.type === 'success' && <CheckCircle className="h-5 w-5" />}
            {downloadFeedback.type === 'error' && <AlertCircle className="h-5 w-5" />}
            {downloadFeedback.type === 'zip' && <Download className="h-5 w-5" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-gray-900 truncate">
              {downloadFeedback.type === 'zip' && downloadFeedback.count
                ? `${downloadFeedback.count} files downloaded as ZIP`
                : downloadFeedback.message}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="flex-shrink-0 p-1"
            onClick={hideDownloadFeedback}
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <style jsx global>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
        [data-workspace-layout] header { position: sticky; top: 0; z-index: 40; }
      `}</style>
    </div>
  );
}

export interface WorkspaceSidebarProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export function WorkspaceSidebar({ children, title, description }: WorkspaceSidebarProps) {
  return (
    <Card variant="outlined" padding="md" className="sticky top-20">
      {(title || description) && (
        <div className="mb-4 pb-4 border-b border-gray-100">
          {title && <h3 className="font-semibold text-gray-900">{title}</h3>}
          {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </Card>
  );
}

interface WorkspacePreviewProps {
  title: string;
  children: ReactNode;
  toolbar?: ReactNode;
  emptyState?: ReactNode;
  metrics?: MetricItem[];
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  commonTranslations: CommonTranslations;
}

export function WorkspacePreview({
  title,
  children,
  toolbar,
  emptyState,
  metrics,
  viewMode = 'grid',
  onViewModeChange,
  commonTranslations,
}: WorkspacePreviewProps) {
  const t = commonTranslations;

  return (
    <Card variant="outlined" padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          {title}
          {metrics && metrics.length > 0 && (
            <Badge variant="outline" size="sm" className="ml-2">
              {metrics.filter(m => m.value !== '—' && m.value !== 0 && m.value !== '0').length} items
            </Badge>
          )}
        </h3>
        <div className="flex items-center gap-2">
          {toolbar}
          {onViewModeChange && (
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1" role="group" aria-label="View mode">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                size="sm"
                className="p-1.5"
                onClick={() => onViewModeChange('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'ghost'}
                size="sm"
                className="p-1.5"
                onClick={() => onViewModeChange('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </Button>
            </div>
          )}
        </div>
      </div>

      {metrics && metrics.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4" role="region" aria-label="Processing metrics">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className="text-center p-3 bg-gray-50 rounded-lg border border-gray-100 transition-colors hover:border-gray-200"
            >
              {metric.icon && <div className="flex justify-center mb-1 text-gray-400">{metric.icon}</div>}
              <p className="text-2xl font-bold text-gray-900 tabular-nums">{metric.value}</p>
              <p className="text-xs text-gray-500 truncate">{metric.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="min-h-[200px]">
        {children}
      </div>

      {emptyState && (
        <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
          {emptyState}
        </div>
      )}
    </Card>
  );
}

interface ProcessingProgressProps {
  isProcessing: boolean;
  progress: number;
  label?: string;
  currentFile?: string;
  processedCount: number;
  totalCount: number;
  onCancel?: () => void;
  cancelled?: boolean;
  commonTranslations: CommonTranslations;
}

export function ProcessingProgress({
  isProcessing,
  progress,
  label = 'Processing...',
  currentFile,
  processedCount,
  totalCount,
  onCancel,
  cancelled = false,
  commonTranslations,
}: ProcessingProgressProps) {
  const t = commonTranslations;

  if (!isProcessing && !cancelled) return null;

  return (
    <div className="space-y-4" role="status" aria-live="polite" aria-label="Processing progress">
      <Progress value={progress} max={100} label={label} showLabel size="lg" />
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          {currentFile ? (
            <>
              Processing: <span className="font-mono text-gray-900 truncate max-w-[200px] inline-block align-middle">{currentFile}</span>
            </>
          ) : (
            <>
              {t.filesProcessed}: <span className="font-medium">{processedCount}</span> / {totalCount}
            </>
          )}
        </span>
        {onCancel && !cancelled && (
          <Button variant="danger" size="sm" onClick={onCancel} className="flex items-center gap-1">
            <X className="h-3 w-3" />
            {t.cancel}
          </Button>
        )}
        {cancelled && (
          <Badge variant="outline" className="text-orange-700 border-orange-300 bg-orange-50">
            {t.cancelled}
          </Badge>
        )}
      </div>
    </div>
  );
}

interface ResultGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
}

export function ResultGrid<T>({ items, renderItem, emptyMessage, emptyIcon }: ResultGridProps<T>) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        {emptyIcon}
        {emptyMessage && <p className="mt-2">{emptyMessage}</p>}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
      {items.map((item, index) => renderItem(item, index))}
    </div>
  );
}

interface ResultListProps<T> {
  items: T[];
  renderRow: (item: T, index: number) => ReactNode;
  columns: { key: string; label: string; width?: string }[];
  emptyMessage?: string;
  emptyIcon?: ReactNode;
}

export function ResultList<T>({ items, renderRow, columns, emptyMessage, emptyIcon }: ResultListProps<T>) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        {emptyIcon}
        {emptyMessage && <p className="mt-2">{emptyMessage}</p>}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto max-h-96">
      <table className="w-full" role="table">
        <thead>
          <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
            {columns.map(col => (
              <th key={col.key} className="pb-2 pr-4 font-medium" style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
              {renderRow(item, index)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ActionBarProps {
  primaryAction?: ReactNode;
  secondaryActions?: ReactNode;
  className?: string;
}

export function ActionBar({ primaryAction, secondaryActions, className }: ActionBarProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row items-start sm:items-center justify-end gap-3 pt-4 border-t border-gray-200', className)}>
      <div className="flex items-center gap-2 w-full sm:w-auto">{secondaryActions}</div>
      <div className="w-full sm:w-auto">{primaryAction}</div>
    </div>
  );
}