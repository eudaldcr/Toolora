'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { limits } from '@/config';
import { FileDropZone } from '@/components/tools/FileDropZone';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Download, X, CheckCircle, AlertCircle, Loader2, Maximize2, Trash2, ChevronRight, Archive } from 'lucide-react';
import { ImageFile } from '@/types';
import { processImage, formatFileSize, formatDimension, generateFileName, revokeObjectURLs } from '@/lib/image/utils';
import JSZip from 'jszip';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface ResizeResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  processedSize: number;
  processedWidth: number;
  processedHeight: number;
  format: string;
  reduction: number;
  blob: Blob;
  url: string;
  error?: string;
}

interface ImageResizerTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

const PRESETS = [
  { name: 'HD (1280x720)', width: 1280, height: 720 },
  { name: 'Full HD (1920x1080)', width: 1920, height: 1080 },
  { name: '4K (3840x2160)', width: 3840, height: 2160 },
  { name: 'Instagram Square (1080x1080)', width: 1080, height: 1080 },
  { name: 'Instagram Portrait (1080x1350)', width: 1080, height: 1350 },
  { name: 'Instagram Story (1080x1920)', width: 1080, height: 1920 },
  { name: 'Facebook Cover (820x312)', width: 820, height: 312 },
  { name: 'Twitter Header (1500x500)', width: 1500, height: 500 },
  { name: 'LinkedIn Banner (1584x396)', width: 1584, height: 396 },
  { name: 'YouTube Thumbnail (1280x720)', width: 1280, height: 720 },
];

const FORMAT_OPTIONS = [
  { value: 'original', label: 'Keep Original' },
  { value: 'webp', label: 'WebP' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
];

export default function ImageResizerClient() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('imageResizer');
  const common = useTranslations('common');

  const commonTranslations: CommonTranslations = {
    privacyNotice: common('privacyNotice'),
    filesProcessed: common('filesProcessed'),
    cancelled: common('cancelled'),
    cancel: common('cancel'),
    download: common('download'),
    error: common('error'),
    complete: common('complete'),
  };

  const [files, setFiles] = useState<ImageFile[]>([]);
  const [results, setResults] = useState<ResizeResult[]>([]);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [resizeMode, setResizeMode] = useState<'exact' | 'fit' | 'fill'>('fit');
  const [quality, setQuality] = useState(90);
  const [format, setFormat] = useState<'webp' | 'jpeg' | 'png' | 'original'>('original');
  const [selectedPreset, setSelectedPreset] = useState<typeof PRESETS[0] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [previewMode, setPreviewMode] = useState<'grid' | 'list'>('grid');

  // Build translation object - next-intl v4: call t() for each key
  const imageResizerT: ImageResizerTranslations = {
    title: t('title'),
    subtitle: t('subtitle'),
    description: t('description'),
    features: [
      t('features.0'),
      t('features.1'),
      t('features.2'),
      t('features.3'),
      t('features.4'),
    ],
    useCases: [
      t('useCases.0'),
      t('useCases.1'),
      t('useCases.2'),
      t('useCases.3'),
    ],
    faq: [
      { question: t('faq.0.question'), answer: t('faq.0.answer') },
      { question: t('faq.1.question'), answer: t('faq.1.answer') },
      { question: t('faq.2.question'), answer: t('faq.2.answer') },
    ],
  };

  const handleFilesChange = useCallback((newFiles: ImageFile[]) => {
    setFiles(newFiles);
  }, []);

  const handleFileSelect = useCallback((file: ImageFile) => {
    setFiles(prev => prev.map(f => f.id === file.id ? { ...f, selected: !f.selected } : f));
  }, []);

  const handleFileRemove = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    setResults(prev => prev.filter(r => r.id !== id));
  }, []);

  const handleClearAll = useCallback(() => {
    files.forEach(f => URL.revokeObjectURL(f.preview));
    results.forEach(r => URL.revokeObjectURL(r.url));
    setFiles([]);
    setResults([]);
    setErrors([]);
  }, [files, results]);

  const handleSelectAll = useCallback(() => {
    setFiles(prev => prev.map(f => ({ ...f, selected: true })));
  }, []);

  const handleDeselectAll = useCallback(() => {
    setFiles(prev => prev.map(f => ({ ...f, selected: false })));
  }, []);

  const handlePresetSelect = useCallback((preset: typeof PRESETS[0]) => {
    setSelectedPreset(preset);
    setWidth(String(preset.width));
    setHeight(String(preset.height));
  }, []);

  const processFiles = useCallback(async () => {
    const selectedFiles = files.filter(f => f.selected && !f.error);
    if (selectedFiles.length === 0) {
      setErrors([common('errors.noFiles')]);
      return;
    }
    if (!width || !height) {
      setErrors([common('error') + ': Please enter width and height']);
      return;
    }

    const targetWidth = parseInt(width, 10);
    const targetHeight = parseInt(height, 10);

    if (targetWidth < 1 || targetWidth > 8192 || targetHeight < 1 || targetHeight > 8192) {
      setErrors([common('error') + ': Dimensions must be between 1 and 8192 pixels']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setCurrentFileIndex(0);
    setErrors([]);

    const newResults: ResizeResult[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      setCurrentFileIndex(i);
      setProgress(Math.round((i / selectedFiles.length) * 100));

      try {
        const result = await processImage(file.file, {
          customWidth: targetWidth,
          customHeight: targetHeight,
          format,
          quality: quality / 100,
          maintainAspectRatio,
          operations: { resize: true, compress: true, convert: format !== 'original', rename: false },
        });
        newResults.push({ ...result, format });
        setFiles(prev => prev.map(f => f.id === file.id ? { ...f, processed: { blob: result.blob, url: result.url, size: result.processedSize, width: result.processedWidth, height: result.processedHeight, format: result.format } } : f));
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Resize failed';
        newResults.push({
          id: crypto.randomUUID(),
          originalName: file.name,
          originalSize: file.size,
          originalWidth: 0,
          originalHeight: 0,
          processedSize: 0,
          processedWidth: 0,
          processedHeight: 0,
          format,
          reduction: 0,
          blob: new Blob(),
          url: '',
          error: errorMsg,
        });
        setErrors(prev => [...prev, `${file.name}: ${errorMsg}`]);
      }
    }

    setResults(newResults);
    setProgress(100);
    setIsProcessing(false);
  }, [files, width, height, format, quality, maintainAspectRatio]);

  const handleCancel = useCallback(() => {
    setIsProcessing(false);
  }, []);

  const handleDownloadAll = useCallback(async () => {
    const validResults = results.filter(r => r.blob && r.blob.size > 0 && !r.error);
    if (validResults.length === 0) return;

    if (validResults.length === 1) {
      const result = validResults[0];
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generateFileName(result.originalName, format, '{name}');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      const zip = new JSZip();
      validResults.forEach((result, index) => {
        const name = generateFileName(result.originalName, format, '{name}', index + 1);
        zip.file(name, result.blob);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zeroup-resized-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [results, format]);

  const handleDownloadSingle = useCallback((result: ResizeResult) => {
    if (!result.blob || result.blob.size === 0) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateFileName(result.originalName, format, '{name}');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [format]);

  const totalOriginalSize = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalProcessedSize = results.reduce((sum, r) => sum + r.processedSize, 0);
  const totalReduction = totalOriginalSize > 0 ? ((totalOriginalSize - totalProcessedSize) / totalOriginalSize) * 100 : 0;
  const avgReduction = results.length > 0 ? results.reduce((sum, r) => sum + r.reduction, 0) / results.length : 0;
  const selectedCount = files.filter(f => f.selected).length;

  const metrics: MetricItem[] = useMemo(() => [
    { label: common('filesProcessed') || 'Resized', value: results.filter(r => !r.error).length, icon: <Maximize2 className="h-5 w-5 text-indigo-500" /> },
    { label: common('totalReduction') || 'Size Change', value: formatFileSize(totalOriginalSize - totalProcessedSize), icon: <Maximize2 className="h-5 w-5 text-green-500" /> },
    { label: common('averageReduction') || 'Avg Reduction', value: `${Math.round(avgReduction)}%`, icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
    { label: common('error') || 'Errors', value: results.filter(r => r.error).length, icon: <AlertCircle className="h-5 w-5 text-red-500" /> },
  ], [results, totalOriginalSize, totalProcessedSize, avgReduction]);

  const renderResultCard = (result: ResizeResult, index: number) => (
    <div key={result.id} className={`border rounded-xl overflow-hidden transition-all hover:shadow-lg ${
      result.error ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
    }`}>
      <div className="aspect-square relative bg-gray-100 flex items-center justify-center">
        {result.blob && result.blob.size > 0 ? (
          <img
            src={result.url}
            alt={`${result.originalName} resized`}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <Maximize2 className="h-12 w-12 text-indigo-600" />
        )}
        {result.error && (
          <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <p className="text-sm font-medium text-gray-900 truncate" title={result.originalName}>{result.originalName}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{formatDimension(result.originalWidth, result.originalHeight)}</span>
          <span>{formatFileSize(result.originalSize)}</span>
        </div>
        {!result.error && (
          <div className="flex items-center justify-between text-xs text-green-600 border-t border-gray-100 pt-3">
            <span>{formatDimension(result.processedWidth, result.processedHeight)}</span>
            <span>{formatFileSize(result.processedSize)}</span>
            <Badge variant="success" size="sm">{result.reduction}%</Badge>
          </div>
        )}
        {result.error && (
          <Badge variant="danger" size="sm" className="w-full justify-center">{common('error')}</Badge>
        )}
        {!result.error && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => handleDownloadSingle(result)}>
            <Download className="h-3 w-3 mr-1" />
            {common('download')}
          </Button>
        )}
      </div>
    </div>
  );

  const renderResultRow = (result: ResizeResult, index: number) => (
    <tr key={result.id} className={`border-b border-gray-100 hover:bg-gray-50 ${result.error ? 'bg-red-50' : ''}`}>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <Maximize2 className="h-10 w-10 text-indigo-600" />
          <div>
            <p className="font-medium text-gray-900 truncate max-w-xs">{result.originalName}</p>
            <p className="text-xs text-gray-500">{formatDimension(result.originalWidth, result.originalHeight)} · {formatFileSize(result.originalSize)}</p>
          </div>
        </div>
      </td>
      <td className="py-3 pr-4 text-sm text-gray-600">
        {result.error ? '—' : `${formatDimension(result.processedWidth, result.processedHeight)} · ${formatFileSize(result.processedSize)}`}
      </td>
      <td className="py-3 pr-4 text-sm">
        {result.error ? '—' : <Badge variant="success" size="sm">{result.reduction}%</Badge>}
      </td>
      <td className="py-3 pr-4">
        {result.error ? (
          <Badge variant="danger" size="sm">{common('error')}</Badge>
        ) : (
          <Badge variant="success" size="sm" dot>{common('complete')}</Badge>
        )}
      </td>
      <td className="py-3">
        {!result.error && (
          <Button variant="ghost" size="sm" onClick={() => handleDownloadSingle(result)}>
            <Download className="h-4 w-4" />
          </Button>
        )}
      </td>
    </tr>
  );

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'Image Tools', href: '/tools/image' },
    { label: imageResizerT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={imageResizerT.title}
      subtitle={imageResizerT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Resize Settings" description="Configure dimensions and output options">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Width (px)"
                  type="number"
                  value={width}
                  onChange={e => setWidth(e.target.value)}
                  placeholder="1920"
                  disabled={isProcessing}
                />
                <Input
                  label="Height (px)"
                  type="number"
                  value={height}
                  onChange={e => setHeight(e.target.value)}
                  placeholder="1080"
                  disabled={isProcessing}
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={maintainAspectRatio}
                  onChange={e => setMaintainAspectRatio(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  disabled={isProcessing}
                />
                <span className="text-sm text-gray-700">Maintain aspect ratio</span>
              </label>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Resize Mode</label>
                <select
                  value={resizeMode}
                  onChange={e => setResizeMode(e.target.value as 'exact' | 'fit' | 'fill')}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isProcessing || !maintainAspectRatio}
                >
                  <option value="fit">Fit (contain within dimensions)</option>
                  <option value="fill">Fill (cover dimensions, may crop)</option>
                  <option value="exact">Exact (stretch to dimensions)</option>
                </select>
              </div>

              <div>
                <Select
                  label="Output Format"
                  options={FORMAT_OPTIONS}
                  value={format}
                  onChange={e => setFormat(e.target.value as 'webp' | 'jpeg' | 'png' | 'original')}
                  disabled={isProcessing}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center justify-between">
                  <span>Quality</span>
                  <span className="font-mono text-indigo-600">{quality}%</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={e => setQuality(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  disabled={isProcessing}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Presets</label>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map(preset => (
                    <button
                      key={preset.name}
                      onClick={() => handlePresetSelect(preset)}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                        selectedPreset?.name === preset.name
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                      disabled={isProcessing}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={handleSelectAll} disabled={selectedCount === files.length || isProcessing || files.length === 0}>
                <CheckCircle className="h-4 w-4 mr-2" />
                {common('selectAll')}
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={handleDeselectAll} disabled={selectedCount === 0 || isProcessing}>
                <X className="h-4 w-4 mr-2" />
                {common('deselectAll')}
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0 || isProcessing}>
                <Trash2 className="h-4 w-4 mr-2" />
                {common('clearAll')}
              </Button>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Results"
        metrics={metrics}
        viewMode={previewMode}
        onViewModeChange={setPreviewMode}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <Button
              variant={previewMode === 'grid' ? 'primary' : 'ghost'}
              size="sm"
              className="p-1.5"
              onClick={() => setPreviewMode('grid')}
              aria-label="Grid view"
              aria-pressed={previewMode === 'grid'}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </Button>
            <Button
              variant={previewMode === 'list' ? 'primary' : 'ghost'}
              size="sm"
              className="p-1.5"
              onClick={() => setPreviewMode('list')}
              aria-label="List view"
              aria-pressed={previewMode === 'list'}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </Button>
          </div>
        }
        emptyState={
          <>
            <Maximize2 className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Upload images and set dimensions to resize</p>
          </>
        }
      >
        <FileDropZone
          files={files}
          onFilesChange={handleFilesChange}
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          onClearAll={handleClearAll}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          disabled={isProcessing}
        />

        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Resizing images..."
          currentFile={isProcessing ? files[currentFileIndex]?.name : undefined}
          processedCount={currentFileIndex}
          totalCount={selectedCount}
          onCancel={handleCancel}
          commonTranslations={commonTranslations}
        />

        {!isProcessing && results.length > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{results.filter(r => !r.error).length}</p>
                <p className="text-xs text-gray-500">{common('complete')}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{formatFileSize(totalOriginalSize - totalProcessedSize)}</p>
                <p className="text-xs text-gray-500">{common('totalReduction')}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{Math.round(avgReduction)}%</p>
                <p className="text-xs text-gray-500">{common('averageReduction')}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-900">{results.filter(r => r.error).length}</p>
                <p className="text-xs text-gray-500">{common('error')}</p>
              </div>
            </div>

            {previewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {results.map((result, index) => renderResultCard(result, index))}
              </div>
            ) : (
              <div className="overflow-x-auto max-h-96">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b border-gray-200">
                      <th className="pb-2 pr-4">File</th>
                      <th className="pb-2 pr-4">Original</th>
                      <th className="pb-2 pr-4">Processed</th>
                      <th className="pb-2 pr-4">Reduction</th>
                      <th className="pb-2 pr-4">Status</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map(renderResultRow)}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={handleClearAll} disabled={results.length === 0 || isProcessing}>
                <Trash2 className="h-4 w-4 mr-1" />
                {common('clearAll')}
              </Button>
              <Button variant="secondary" onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0 || isProcessing}>
                <Archive className="h-4 w-4 mr-1" />
                {common('downloadZip')}
              </Button>
              <Button onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0 || isProcessing}>
                <Download className="h-4 w-4 mr-1" />
                {common('downloadAll')}
              </Button>
            </div>
          </div>
        )}
      </WorkspacePreview>

      {!isProcessing && selectedCount > 0 && (
        <Button size="lg" className="w-full" onClick={processFiles} disabled={files.filter(f => f.selected && !f.error).length === 0}>
          <Maximize2 className="h-5 w-5 mr-2" />
          Resize Images
        </Button>
      )}

      {errors.length > 0 && (
        <Card variant="outlined" padding="md" className="border-red-200 bg-red-50">
          <h4 className="font-medium text-red-800 mb-2 flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {common('error')}
          </h4>
          <ul className="text-sm text-red-700 space-y-1">
            {errors.map((error, index) => (
              <li key={index} className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {imageResizerT.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Use Cases</h2>
          <ul className="space-y-3">
            {imageResizerT.useCases.map((useCase, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{useCase}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">FAQ</h2>
          <div className="space-y-4">
            {imageResizerT.faq.map((faq, index) => (
              <details key={index} className="group bg-white border border-gray-200 rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <h3 className="text-lg font-medium text-gray-900 pr-4">{faq.question}</h3>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-6 pb-6 border-t border-gray-100">
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}