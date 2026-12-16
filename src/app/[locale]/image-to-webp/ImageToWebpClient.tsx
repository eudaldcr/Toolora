'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { limits } from '@/config';
import { FileDropZone } from '@/components/tools/FileDropZone';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Download, X, CheckCircle, AlertCircle, Loader2, FileImage, Trash2, Settings, ChevronRight, Archive } from 'lucide-react';
import { ImageFile } from '@/types';
import { processImage, formatFileSize, formatDimension, generateFileName, revokeObjectURLs } from '@/lib/image/utils';
import JSZip from 'jszip';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface ConversionResult {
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

interface ImageToWebpTranslations {
  title: string;
  subtitle: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface ImageToWebpClientProps {
  locale: string;
}

export function ImageToWebpClient({ locale }: ImageToWebpClientProps) {
  const t = useTranslations('imageToWebp');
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
  const [results, setResults] = useState<ConversionResult[]>([]);
  const [quality, setQuality] = useState(85);
  const [lossless, setLossless] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [previewMode, setPreviewMode] = useState<'grid' | 'list'>('grid');

  const imageToWebpT = t as unknown as ImageToWebpTranslations;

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

  const processFiles = useCallback(async () => {
    const selectedFiles = files.filter(f => f.selected && !f.error);
    if (selectedFiles.length === 0) {
      setErrors([common('errors.noFiles')]);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setCurrentFileIndex(0);
    setErrors([]);

    const newResults: ConversionResult[] = [];
    let successCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      setCurrentFileIndex(i);
      setProgress(Math.round((i / selectedFiles.length) * 100));

      try {
        const result = await processImage(file.file, {
          format: 'webp',
          quality: quality / 100,
          maintainAspectRatio: true,
          operations: { resize: false, compress: true, convert: true, rename: false },
        });
        newResults.push({
          id: crypto.randomUUID(),
          originalName: file.name,
          originalSize: file.size,
          originalWidth: result.processedWidth || 0,
          originalHeight: result.processedHeight || 0,
          processedSize: result.processedSize,
          processedWidth: result.processedWidth || 0,
          processedHeight: result.processedHeight || 0,
          format: 'webp',
          reduction: result.reduction,
          blob: result.blob,
          url: result.url,
        });
        successCount++;

        setFiles(prev => prev.map(f =>
          f.id === file.id ? { ...f, processed: { blob: result.blob, url: result.url, size: result.processedSize, width: result.processedWidth || 0, height: result.processedHeight || 0, format: 'webp' } } : f
        ));
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : common('errors.genericError');
        newResults.push({
          id: crypto.randomUUID(),
          originalName: file.name,
          originalSize: file.size,
          originalWidth: 0,
          originalHeight: 0,
          processedSize: 0,
          processedWidth: 0,
          processedHeight: 0,
          format: 'webp',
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
  }, [files, quality, lossless]);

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
      a.download = generateFileName(result.originalName, 'webp', '{name}');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      const zip = new JSZip();
      validResults.forEach((result, index) => {
        const name = generateFileName(result.originalName, 'webp', '{name}', index + 1);
        zip.file(name, result.blob);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toolora-webp-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [results]);

  const handleDownloadSingle = useCallback((result: ConversionResult) => {
    if (!result.blob || result.blob.size === 0) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateFileName(result.originalName, 'webp', '{name}');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const totalOriginalSize = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalProcessedSize = results.reduce((sum, r) => sum + r.processedSize, 0);
  const totalReduction = totalOriginalSize > 0 ? ((totalOriginalSize - totalProcessedSize) / totalOriginalSize) * 100 : 0;
  const avgReduction = results.length > 0 ? results.reduce((sum, r) => sum + r.reduction, 0) / results.length : 0;

  useMemo(() => {
    files.forEach(f => URL.revokeObjectURL(f.preview));
    results.forEach(r => URL.revokeObjectURL(r.url));
  }, []);

  const selectedCount = files.filter(f => f.selected).length;

  const metrics: MetricItem[] = [
    { label: 'Files', value: files.length.toString(), icon: <FileImage className="h-5 w-5 text-blue-500" /> },
    { label: 'Selected', value: selectedCount.toString(), icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
    { label: 'Quality', value: `${quality}%`, icon: <Settings className="h-5 w-5 text-purple-500" /> },
    { label: 'Mode', value: lossless ? 'Lossless' : 'Lossy', icon: <FileImage className="h-5 w-5 text-indigo-500" /> },
  ];

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'Image Tools', href: '/tools/image' },
    { label: imageToWebpT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={imageToWebpT.title}
      subtitle={imageToWebpT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Upload Images" description="">
            <FileDropZone
              files={files}
              onFilesChange={handleFilesChange}
              onFileSelect={handleFileSelect}
              onFileRemove={handleFileRemove}
              onClearAll={handleClearAll}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              disabled={isProcessing}
              maxFiles={limits.maxFiles}
              maxFileSize={limits.maxFileSize}
              maxTotalSize={limits.maxTotalSize}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Settings" description="">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {common('quality')}: {quality}%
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
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="lossless"
                  checked={lossless}
                  onChange={e => setLossless(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  disabled={isProcessing}
                />
                <label htmlFor="lossless" className="text-sm text-gray-700">
                  {common('lossless') || 'Lossless compression'}
                </label>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Actions" description="">
            <div className="space-y-2">
              <Button onClick={processFiles} disabled={isProcessing || files.filter(f => f.selected).length === 0} className="w-full justify-start gap-2">
                <Loader2 className="h-4 w-4" />
                {isProcessing ? common('processing') : common('startProcessing')}
              </Button>
              <Button variant="secondary" onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0} className="w-full justify-start gap-2">
                <Archive className="h-4 w-4" />
                {common('downloadZip')}
              </Button>
              <Button variant="outline" onClick={handleClearAll} disabled={files.length === 0 && results.length === 0} className="w-full justify-start gap-2">
                <Trash2 className="h-4 w-4" />
                {common('clearAll')}
              </Button>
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
                <span className="font-medium text-gray-900">WebP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Quality</span>
                <span className="font-medium text-gray-900">{quality}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Mode</span>
                <span className="font-medium text-gray-900">{lossless ? 'Lossless' : 'Lossy'}</span>
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Upload & Preview"
        metrics={metrics}
        commonTranslations={commonTranslations}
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
              id="image-to-webp-upload"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('image-to-webp-upload')?.click()} disabled={isProcessing}>
              <FileImage className="h-3 w-3 mr-1" />
              Add Images
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileImage className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Drag and drop images or click to upload</p>
            <p className="text-sm mt-1">JPG, PNG, GIF, BMP, TIFF • Max 50MB each</p>
          </>
        }
      >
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
                    <X className="h-4 w-4" />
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
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Converted', value: results.filter(r => !r.error).length.toString(), icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
          { label: 'Total Reduction', value: formatFileSize(totalOriginalSize - totalProcessedSize), icon: <Archive className="h-5 w-5 text-blue-500" /> },
          { label: 'Avg Reduction', value: `${Math.round(avgReduction)}%`, icon: <CheckCircle className="h-5 w-5 text-purple-500" /> },
          { label: 'Errors', value: results.filter(r => r.error).length.toString(), icon: <AlertCircle className="h-5 w-5 text-red-500" /> },
        ]}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setPreviewMode('grid')}>
              <FileImage className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setPreviewMode('list')}>
              <FileImage className="h-3 w-3" />
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileImage className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Converted WebP images will appear here</p>
          </>
        }
      >
        {isProcessing && (
          <ProcessingProgress
            isProcessing={isProcessing}
            progress={progress}
            label={common('processing')}
            processedCount={currentFileIndex}
            totalCount={files.filter(f => f.selected).length}
            onCancel={handleCancel}
            commonTranslations={commonTranslations}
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
                          alt={`${result.originalName} converted`}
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
                          {common('download')}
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
                      <th className="pb-2 pr-4">Converted</th>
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4 mr-1" />
                {common('clearResults') || 'Clear Results'}
              </Button>
              <Button variant="secondary" onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0}>
                <Archive className="h-4 w-4 mr-1" />
                {common('downloadZip')}
              </Button>
              <Button onClick={handleDownloadAll} disabled={results.filter(r => !r.error).length === 0}>
                <Download className="h-4 w-4 mr-1" />
                {common('downloadAll')}
              </Button>
            </div>
          </div>
        )}

        {!isProcessing && results.length === 0 && files.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <FileImage className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Converted WebP images will appear here</p>
          </div>
        )}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {imageToWebpT.features?.map((feature, index) => (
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
            {imageToWebpT.useCases?.map((useCase, index) => (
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
            {imageToWebpT.faq?.map((faq, index) => (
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