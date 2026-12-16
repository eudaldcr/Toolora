'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { presets } from '@/config';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Download, X, CheckCircle, AlertCircle, Loader2, RotateCcw, Trash2, ChevronDown, ChevronUp, Image as ImageIcon, FileImage, Archive, Settings, Eye, EyeOff, Shield, X as XIcon } from 'lucide-react';
import { ImageFile, ProcessingOptions, Preset, ProcessingResult } from '@/types';
import { processImage, formatFileSize, formatDimension, generateFileName } from '@/lib/image/utils';
import { trackEvent, analyticsEvents } from '@/components/analytics/UmamiAnalytics';
import JSZip from 'jszip';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';

const imageStudioPresets = presets.imageStudio as Preset[];

const OPERATIONS = [
  { id: 'resize', label: 'Resize', icon: <RotateCcw className="h-4 w-4" /> },
  { id: 'compress', label: 'Compress', icon: <Settings className="h-4 w-4" /> },
  { id: 'convert', label: 'Convert Format', icon: <FileImage className="h-4 w-4" /> },
  { id: 'rename', label: 'Rename Files', icon: <FileImage className="h-4 w-4" /> },
];

const FORMAT_OPTIONS = [
  { value: 'webp', label: 'WebP' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'original', label: 'Keep Original' },
];

interface ImageStudioTranslations {
  title: string;
  subtitle: string;
  uploadArea: {
    title: string;
    description: string;
    formats: string;
  };
  presets: {
    title: string;
    description: string;
    custom: string;
  };
  operations: {
    title: string;
    resize: string;
    compress: string;
    convert: string;
    rename: string;
    maintainAspectRatio: string;
    customDimensions: string;
    width: string;
    height: string;
    format: string;
  };
  preview: {
    title: string;
    noPreview: string;
  };
  stats: {
    filesProcessed: string;
    totalReduction: string;
    averageReduction: string;
    timeElapsed: string;
  };
  actions: {
    process: string;
    cancel: string;
    clearResults: string;
    downloadZip: string;
    downloadAll: string;
    processing: string;
  };
  errors: {
    noFiles: string;
    processingFailed: string;
    fileTooLarge: string;
    unsupportedFormat: string;
    memoryError: string;
    genericError: string;
  };
}

interface CommonTranslations {
  tools: string;
  quality: string;
  download: string;
  error: string;
  complete: string;
  errors: {
    noFiles: string;
    genericError: string;
  };
  privacyNotice: string;
  filesProcessed: string;
  cancelled: string;
  cancel: string;
}

interface ImageStudioClientProps {
  locale: string;
  imageStudioTranslations: ImageStudioTranslations;
  commonTranslations: CommonTranslations;
}

export function ImageStudioClient({ locale, imageStudioTranslations, commonTranslations }: ImageStudioClientProps) {
  const t = imageStudioTranslations;
  const common = commonTranslations;
  const [files, setFiles] = useState<ImageFile[]>([]);
  const [results, setResults] = useState<ProcessingResult[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(imageStudioPresets[0]);
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [format, setFormat] = useState<'webp' | 'jpeg' | 'png' | 'original'>('webp');
  const [quality, setQuality] = useState(85);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [operations, setOperations] = useState({
    resize: true,
    compress: true,
    convert: true,
    rename: false,
  });
  const [renamePattern, setRenamePattern] = useState('{name}');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [cancelled, setCancelled] = useState(false);
  const [showCustomDimensions, setShowCustomDimensions] = useState(false);
  const [previewMode, setPreviewMode] = useState<'grid' | 'list'>('grid');
  const workerRef = useRef<Worker | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  const handlePresetChange = useCallback((preset: Preset) => {
    setSelectedPreset(preset);
    if (!preset.isCustom) {
      setCustomWidth(String(preset.width));
      setCustomHeight(String(preset.height));
      setFormat(preset.format as 'webp' | 'jpeg' | 'png' | 'original');
      setQuality(Math.round(preset.quality * 100));
      setMaintainAspectRatio(preset.maintainAspectRatio);
      setShowCustomDimensions(false);
    } else {
      setShowCustomDimensions(true);
    }
    analyticsEvents.presetSelected(preset.id, 'image', locale);
  }, [locale]);

  const handleOperationToggle = useCallback((op: string) => {
    setOperations(prev => ({ ...prev, [op]: !prev[op as keyof typeof prev] }));
  }, []);

  const processFiles = useCallback(async () => {
    const selectedFiles = files.filter(f => f.selected && !f.error);
    if (selectedFiles.length === 0) {
      setErrors([common.errors.noFiles]);
      return;
    }

    const opts: ProcessingOptions = {
      preset: selectedPreset || undefined,
      customWidth: customWidth ? parseInt(customWidth, 10) : undefined,
      customHeight: customHeight ? parseInt(customHeight, 10) : undefined,
      format,
      quality: quality / 100,
      maintainAspectRatio,
      operations,
      renamePattern,
    };

    setIsProcessing(true);
    setProgress(0);
    setCurrentFileIndex(0);
    setErrors([]);
    setCancelled(false);
    abortControllerRef.current = new AbortController();

    analyticsEvents.imageBatchStart(selectedFiles.length, selectedPreset?.id || null, locale);

    const newResults: ProcessingResult[] = [];
    let successCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      if (cancelled || abortControllerRef.current?.signal.aborted) break;

      const file = selectedFiles[i];
      setCurrentFileIndex(i);
      setProgress(Math.round((i / selectedFiles.length) * 100));

      try {
        const result = await processImage(file.file, opts, selectedPreset || undefined);
        newResults.push(result);
        successCount++;

        setFiles(prev => prev.map(f =>
          f.id === file.id ? { ...f, processed: { blob: result.blob, url: result.url, size: result.processedSize, width: result.processedWidth, height: result.processedHeight, format: result.format } } : f
        ));
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : common.errors.genericError;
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

    analyticsEvents.imageBatchComplete(selectedFiles.length, successCount, selectedPreset?.id || null, locale);
  }, [files, selectedPreset, customWidth, customHeight, format, quality, maintainAspectRatio, operations, renamePattern, locale, cancelled]);

  const handleCancel = useCallback(() => {
    setCancelled(true);
    abortControllerRef.current?.abort();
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
      a.download = generateFileName(result.originalName, format, renamePattern);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      analyticsEvents.fileDownload('image-studio', format, locale);
    } else {
      const zip = new JSZip();
      validResults.forEach((result, index) => {
        const name = generateFileName(result.originalName, format, renamePattern, index + 1);
        zip.file(name, result.blob);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toolora-images-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      analyticsEvents.zipDownload('image-studio', validResults.length, locale);
    }
  }, [results, format, renamePattern, locale]);

  const handleDownloadSingle = useCallback((result: ProcessingResult) => {
    if (!result.blob || result.blob.size === 0) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateFileName(result.originalName, format, renamePattern);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    analyticsEvents.fileDownload('image-studio', format, locale);
  }, [format, renamePattern, locale]);

  const totalOriginalSize = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalProcessedSize = results.reduce((sum, r) => sum + r.processedSize, 0);
  const totalReduction = totalOriginalSize > 0 ? ((totalOriginalSize - totalProcessedSize) / totalOriginalSize) * 100 : 0;
  const avgReduction = results.length > 0 ? results.reduce((sum, r) => sum + r.reduction, 0) / results.length : 0;

  useEffect(() => {
    return () => {
      files.forEach(f => URL.revokeObjectURL(f.preview));
      results.forEach(r => URL.revokeObjectURL(r.url));
    };
  }, []);

  const selectedCount = files.filter(f => f.selected).length;

  const metrics: MetricItem[] = [
    { label: 'Files', value: files.length.toString(), icon: <FileImage className="h-5 w-5 text-indigo-500" /> },
    { label: 'Selected', value: selectedCount.toString(), icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
    { label: 'Preset', value: selectedPreset?.name[locale as keyof typeof selectedPreset.name] || selectedPreset?.name.en || 'Custom', icon: <Settings className="h-5 w-5 text-blue-500" /> },
    { label: 'Format', value: format.toUpperCase(), icon: <ImageIcon className="h-5 w-5 text-purple-500" /> },
  ];

  const breadcrumbs = [
    { label: common.tools, href: `/${locale}/tools` },
    { label: 'Image Tools', href: `/${locale}/tools/image` },
    { label: t.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={t.title}
      subtitle={t.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={common}
      sidebar={
        <>
          <WorkspaceSidebar title="Upload Images" description="">
            <div className="space-y-3">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) {
                    const newFiles = Array.from(e.target.files).map(file => ({
                      id: crypto.randomUUID(),
                      file,
                      name: file.name,
                      size: file.size,
                      type: file.type,
                      preview: URL.createObjectURL(file),
                      selected: true,
                      error: undefined,
                    }));
                    setFiles(prev => [...prev, ...newFiles]);
                  }
                  if (e.target) e.target.value = '';
                }}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={isProcessing}
              />
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleSelectAll} disabled={files.length === 0 || isProcessing} className="flex-1">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Select All
                </Button>
                <Button variant="ghost" size="sm" onClick={handleDeselectAll} disabled={files.length === 0 || isProcessing} className="flex-1">
                  <XIcon className="h-3 w-3 mr-1" />
                  Deselect All
                </Button>
              </div>
              {files.length > 0 && (
                <Button variant="outline" size="sm" onClick={handleClearAll} className="w-full" disabled={isProcessing}>
                  <Trash2 className="h-3 w-3 mr-1" />
                  Clear All
                </Button>
              )}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Presets" description="">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {imageStudioPresets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetChange(preset)}
                  className={`
                    w-full text-left p-3 rounded-lg border transition-all
                    ${selectedPreset?.id === preset.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'}
                  `}
                  disabled={isProcessing}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{preset.name[locale as keyof typeof preset.name] || preset.name.en}</p>
                      <p className="text-xs text-gray-500">{preset.description[locale as keyof typeof preset.description] || preset.description.en}</p>
                    </div>
                    {selectedPreset?.id === preset.id && (
                      <CheckCircle className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Operations" description="">
            <div className="space-y-4">
              <div className="space-y-2">
                {OPERATIONS.map(op => (
                  <label key={op.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={operations[op.id as keyof typeof operations]}
                      onChange={() => handleOperationToggle(op.id)}
                      className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                      disabled={isProcessing}
                    />
                    <span className="text-sm text-gray-700">{t.operations[op.id as keyof ImageStudioTranslations['operations']]}</span>
                  </label>
                ))}
              </div>

              {(operations.resize || operations.convert) && (
                <div className="mt-4 space-y-4">
                  {operations.resize && (
                    <div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={maintainAspectRatio}
                          onChange={e => setMaintainAspectRatio(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                          disabled={isProcessing}
                        />
                        <span className="text-sm text-gray-700">{t.operations.maintainAspectRatio}</span>
                      </label>
                      {showCustomDimensions || (selectedPreset?.isCustom && !operations.resize) ? (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <input
                            type="number"
                            placeholder={t.operations.width}
                            value={customWidth}
                            onChange={e => setCustomWidth(e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            disabled={isProcessing || !maintainAspectRatio}
                          />
                          <input
                            type="number"
                            placeholder={t.operations.height}
                            value={customHeight}
                            onChange={e => setCustomHeight(e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            disabled={isProcessing || !maintainAspectRatio}
                          />
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 mt-1">
                          {selectedPreset && !selectedPreset.isCustom
                            ? `${t.operations.customDimensions}: ${selectedPreset.width > 0 ? selectedPreset.width : 'Auto'} × ${selectedPreset.height > 0 ? selectedPreset.height : 'Auto'}`
                            : t.operations.customDimensions}
                        </p>
                      )}
                    </div>
                  )}

                  {operations.convert && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.operations.format}</label>
                      <select
                        value={format}
                        onChange={e => setFormat(e.target.value as 'webp' | 'jpeg' | 'png' | 'original')}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={isProcessing}
                      >
                        {FORMAT_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(operations.compress || operations.convert) && (
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">
                        {common.quality}: {quality}%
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
                  )}

                  {operations.rename && (
                    <input
                      type="text"
                      placeholder="{name}"
                      value={renamePattern}
                      onChange={e => setRenamePattern(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      disabled={isProcessing}
                    />
                  )}
                </div>
              )}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Quick Stats" description="">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Files</span>
                <span className="font-medium text-gray-900">{files.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Selected</span>
                <span className="font-medium text-gray-900 text-green-600">{selectedCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Output Format</span>
                <span className="font-medium text-gray-900">{format.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Quality</span>
                <span className="font-medium text-gray-900">{quality}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Aspect Ratio</span>
                <span className="font-medium text-gray-900">{maintainAspectRatio ? 'Locked' : 'Free'}</span>
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Upload & Preview"
        metrics={metrics}
        commonTranslations={common}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files) {
                  const newFiles = Array.from(e.target.files).map(file => ({
                    id: crypto.randomUUID(),
                    file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    preview: URL.createObjectURL(file),
                    selected: true,
                    error: undefined,
                  }));
                  setFiles(prev => [...prev, ...newFiles]);
                }
                if (e.target) e.target.value = '';
              }}
              className="hidden"
              id="image-studio-upload"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('image-studio-upload')?.click()} disabled={isProcessing}>
              <ImageIcon className="h-3 w-3 mr-1" />
              Add Images
            </Button>
          </div>
        }
        emptyState={
          <>
            <ImageIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Drag and drop images or click "Add Images"</p>
            <p className="text-sm mt-1">Up to 50 images • 50MB each • 500MB total</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {files.length > 0 && (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {files.map((file, index) => (
              <div key={file.id} className={`border border-gray-200 rounded-lg overflow-hidden ${file.error ? 'border-red-200 bg-red-50' : ''}`}>
                <div className="flex items-center gap-3 p-3 bg-gray-50">
                  <input
                    type="checkbox"
                    checked={file.selected}
                    onChange={() => handleFileSelect(file)}
                    className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    disabled={isProcessing}
                  />
                  <img src={file.preview} alt={file.name} className="h-10 w-10 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                  </div>
                  <Badge variant="outline" size="sm" className={file.selected ? 'bg-green-50 text-green-700 border-green-200' : ''}>
                    {file.selected ? 'Selected' : 'Pending'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFileRemove(file.id)}
                    disabled={isProcessing}
                    className="text-red-600 hover:text-red-700"
                  >
                    <XIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {files.length === 0 && !isProcessing && results.length === 0 && null}
      </WorkspacePreview>

      <WorkspacePreview
        title="Results"
        commonTranslations={common}
        metrics={[
          { label: 'Processed', value: results.filter(r => !r.error).length.toString(), icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
          { label: 'Total Reduction', value: formatFileSize(totalOriginalSize - totalProcessedSize), icon: <Archive className="h-5 w-5 text-blue-500" /> },
          { label: 'Avg Reduction', value: `${Math.round(avgReduction)}%`, icon: <CheckCircle className="h-5 w-5 text-purple-500" /> },
          { label: 'Errors', value: results.filter(r => r.error).length.toString(), icon: <AlertCircle className="h-5 w-5 text-red-500" /> },
        ]}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setPreviewMode('grid')}>
              <ImageIcon className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setPreviewMode('list')}>
              <FileImage className="h-3 w-3" />
            </Button>
          </div>
        }
        emptyState={
          <>
            <ImageIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>{t.preview.noPreview}</p>
          </>
        }
      >
        {isProcessing && (
          <ProcessingProgress
            isProcessing={isProcessing}
            progress={progress}
            label={t.actions.processing}
            processedCount={currentFileIndex}
            totalCount={files.filter(f => f.selected).length}
            onCancel={handleCancel}
            commonTranslations={common}
          />
        )}

        {!isProcessing && results.length > 0 && (
          <div className="space-y-4">
            {previewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {results.map(result => (
                  <div key={result.id} className={`
                    border rounded-lg overflow-hidden
                    ${result.error ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'}
                  `}>
                    <div className="aspect-square relative bg-gray-100">
                      {result.blob && result.blob.size > 0 ? (
                        <img
                          src={result.url}
                          alt={`${result.originalName} processed`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <AlertCircle className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="p-3 space-y-2">
                      <p className="text-sm font-medium text-gray-900 truncate">{result.originalName}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatDimension(result.originalWidth, result.originalHeight)}</span>
                        <span>{formatFileSize(result.originalSize)}</span>
                      </div>
                      {!result.error && (
                        <div className="flex items-center justify-between text-xs text-green-600 border-t border-gray-100 pt-2">
                          <span>{formatDimension(result.processedWidth, result.processedHeight)}</span>
                          <span>{formatFileSize(result.processedSize)}</span>
                          <Badge variant="success" size="sm">{result.reduction}%</Badge>
                        </div>
                      )}
                      {result.error && (
                        <p className="text-xs text-red-600">{result.error}</p>
                      )}
                      {!result.error && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => handleDownloadSingle(result)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          {common.download}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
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
                    {results.map(result => (
                      <tr key={result.id} className="border-b border-gray-100">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-gray-900">{result.originalName}</p>
                        </td>
                        <td className="py-3 pr-4 text-sm text-gray-600">
                          {formatDimension(result.originalWidth, result.originalHeight)} · {formatFileSize(result.originalSize)}
                        </td>
                        <td className="py-3 pr-4 text-sm text-gray-600">
                          {result.error ? '—' : `${formatDimension(result.processedWidth, result.processedHeight)} · ${formatFileSize(result.processedSize)}`}
                        </td>
                        <td className="py-3 pr-4 text-sm">
                          {result.error ? '—' : <Badge variant="success" size="sm">{result.reduction}%</Badge>}
                        </td>
                        <td className="py-3 pr-4">
                          {result.error ? (
                            <Badge variant="danger" size="sm">{common.error}</Badge>
                          ) : (
                            <Badge variant="success" size="sm" dot>{common.complete}</Badge>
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4 mr-1" />
                {t.actions.clearResults}
              </Button>
              <Button variant="secondary" onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0}>
                <Archive className="h-4 w-4 mr-1" />
                {t.actions.downloadZip}
              </Button>
              <Button onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0}>
                <Download className="h-4 w-4 mr-1" />
                {t.actions.downloadAll}
              </Button>
            </div>
          </div>
        )}

        {!isProcessing && results.length === 0 && files.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <ImageIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>{t.preview.noPreview}</p>
          </div>
        )}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {t.presets.title && (
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">Smart presets for Shopify, Etsy, Instagram, and web optimization</span>
              </li>
            )}
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Batch process up to 50 images with progress tracking</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Convert between JPEG, PNG, WebP formats</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Resize by dimensions, percentage, or preset sizes</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Adjustable quality with real-time preview</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Download individually or as ZIP archive</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">100% local processing - no uploads</span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Use Cases</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">E-commerce product photo preparation</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Social media content optimization</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Website image optimization for Core Web Vitals</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Batch format conversion for CMS</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Archive optimization and storage reduction</span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">FAQ</h2>
          <div className="space-y-4">
            {[
              {
                question: 'Are my images uploaded to your servers?',
                answer: 'No. All processing happens in your browser using Web APIs. Your images never leave your device.'
              },
              {
                question: 'What is the maximum file size?',
                answer: '50MB per image, 500MB total per batch. For larger files, process in smaller batches.'
              },
              {
                question: 'Do you add watermarks?',
                answer: 'Never. Your images remain exactly as you process them, without any branding.'
              },
              {
                question: 'Can I process animated GIFs?',
                answer: 'GIF to static formats converts the first frame only. For animated WebP, use specialized tools.'
              },
              {
                question: 'Is EXIF data preserved?',
                answer: 'By default, metadata is preserved. You can choose to strip it for privacy or file size reduction.'
              },
              {
                question: 'Which browsers are supported?',
                answer: 'Modern browsers: Chrome, Firefox, Safari, Edge (latest versions). Requires WebAssembly and Canvas support.'
              }
            ].map((faq, index) => (
              <details key={index} className="group bg-white border border-gray-200 rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <h3 className="text-lg font-medium text-gray-900 pr-4">{faq.question}</h3>
                  <ChevronDown className="h-5 w-5 text-gray-400 group-open:rotate-180 transition-transform" />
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