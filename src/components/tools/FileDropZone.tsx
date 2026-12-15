'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle, FileImage, Loader2, Eye, Trash2, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { limits } from '@/config';
import { ImageFile } from '@/types';
import { formatFileSize, validateImageFile, createImagePreview } from '@/lib/image/utils';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface FileDropZoneProps {
  files: ImageFile[];
  onFilesChange: (files: ImageFile[]) => void;
  onFileSelect: (file: ImageFile) => void;
  onFileRemove: (id: string) => void;
  onClearAll: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  maxFiles?: number;
  maxFileSize?: number;
  maxTotalSize?: number;
  acceptedTypes?: string[];
  disabled?: boolean;
  showPreview?: boolean;
  compact?: boolean;
}

export function FileDropZone({
  files,
  onFilesChange,
  onFileSelect,
  onFileRemove,
  onClearAll,
  onSelectAll,
  onDeselectAll,
  maxFiles = limits.maxFiles,
  maxFileSize = limits.maxFileSize,
  maxTotalSize = limits.maxTotalSize,
  acceptedTypes = limits.allowedImageTypes,
  disabled = false,
  showPreview = true,
  compact = false,
}: FileDropZoneProps) {
  const t = useTranslations('common');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const selectedCount = files.filter(f => f.selected).length;
  const processedCount = files.filter(f => f.processed).length;
  const errorCount = files.filter(f => f.error).length;

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  }, [disabled]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
    if (e.target) e.target.value = '';
  }, []);

  const processFiles = async (newFiles: File[]) => {
    const currentCount = files.length;
    const availableSlots = maxFiles - currentCount;

    if (availableSlots <= 0) {
      setErrors(prev => ({ ...prev, global: `${t('maxFiles')} (${maxFiles})` }));
      return;
    }

    const filesToProcess = newFiles.slice(0, availableSlots);
    const newErrors: Record<string, string> = {};

    for (const file of filesToProcess) {
      const validationError = validateImageFile(file, { maxFileSize, allowedImageTypes: acceptedTypes });
      if (validationError) {
        newErrors[file.name] = validationError;
        continue;
      }

      if (totalSize + file.size > maxTotalSize) {
        newErrors[file.name] = `${t('totalSizeLimit')}: ${formatFileSize(maxTotalSize)}`;
        continue;
      }

      try {
        const preview = await createImagePreview(file);
        const imageFile: ImageFile = {
          id: crypto.randomUUID(),
          file,
          preview,
          name: file.name,
          size: file.size,
          type: file.type,
          selected: true,
        };
        onFilesChange([...files, imageFile]);
        setExpandedFiles(prev => new Set(prev).add(imageFile.id));
      } catch {
        newErrors[file.name] = t('error');
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...newErrors }));
    }
  };

  const handleRemove = (id: string) => {
    onFileRemove(id);
    setErrors(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setExpandedFiles(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleSelect = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file) onFileSelect(file);
  };

  const toggleExpand = (id: string) => {
    setExpandedFiles(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderFileItem = (file: ImageFile) => {
    const isExpanded = expandedFiles.has(file.id);
    const hasProcessed = !!file.processed;
    const hasError = !!file.error;

    return (
      <div
        key={file.id}
        className={cn(
          'group relative overflow-hidden transition-all duration-200',
          'rounded-xl border',
          file.selected ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200' : 'bg-white border-gray-200 hover:border-gray-300',
          hasError && 'bg-red-50 border-red-200',
          compact && 'py-2'
        )}
        data-file-id={file.id}
      >
        <div className="flex items-center gap-3 p-3">
          <input
            type="checkbox"
            checked={file.selected}
            onChange={() => handleSelect(file.id)}
            className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-2 focus:ring-indigo-500 flex-shrink-0"
            aria-label={file.selected ? t('deselectAll') : t('selectAll')}
            disabled={disabled}
          />

          <div className="relative h-12 w-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
            {file.preview && (
              <img
                src={file.preview}
                alt=""
                className="w-full h-full object-cover transition-opacity"
                aria-hidden="true"
              />
            )}
            {hasError && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-50">
                <AlertCircle className="h-6 w-6 text-red-500" />
              </div>
            )}
            {hasProcessed && !hasError && (
              <div className="absolute inset-0 flex items-center justify-center bg-green-500/10">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-gray-900 truncate flex-1">{file.name}</p>
              {hasError && (
                <Badge variant="danger" size="sm">{t('error')}</Badge>
              )}
              {hasProcessed && !hasError && (
                <Badge variant="success" size="sm">{t('complete')}</Badge>
              )}
            </div>
            <p className="text-xs text-gray-500 flex items-center gap-2">
              <span>{formatFileSize(file.size)}</span>
              <span className="text-gray-300">·</span>
              <span>{file.type}</span>
              {file.width && file.height && (
                <>
                  <span className="text-gray-300">·</span>
                  <span>{file.width}×{file.height}</span>
                </>
              )}
            </p>
            {hasError && (
              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 flex-shrink-0" />
                {file.error}
              </p>
            )}
            {hasProcessed && !hasError && file.processed && (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-2">
                <CheckCircle className="h-3 w-3 flex-shrink-0" />
                <span>{formatFileSize(file.processed.size)}</span>
                <span className="text-gray-300">·</span>
                <span>{file.processed.width}×{file.processed.height}</span>
                <Badge variant="success" size="sm">
                  {Math.round(((file.size - file.processed.size) / file.size) * 100)}%
                </Badge>
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            {showPreview && !compact && (
              <Button
                variant="ghost"
                size="sm"
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                onClick={() => toggleExpand(file.id)}
                aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                aria-expanded={isExpanded}
              >
                <ChevronDown className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-180')} />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50"
              onClick={() => handleRemove(file.id)}
              aria-label={t('removeFile')}
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {isExpanded && !compact && (
          <div className="border-t border-gray-200 bg-gray-50/50 px-3 pb-3 space-y-2 animate-slide-down">
            {hasProcessed && !hasError && file.processed && (
              <div className="flex items-center justify-center">
                <img
                  src={file.processed.url}
                  alt={`${file.name} processed`}
                  className="max-h-32 max-w-full rounded-lg border border-gray-200 shadow-sm"
                />
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="font-mono">{file.id.slice(0, 8)}...</span>
              {file.processed && (
                <>
                  <span className="text-green-600">✓ Processed</span>
                  <span className="text-gray-300">|</span>
                  <span>{file.processed.format?.toUpperCase()}</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (compact) {
    return (
      <div className="space-y-3" data-file-drop-zone>
        {Object.keys(errors).length > 0 && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3" role="alert">
            <h4 className="font-medium text-red-800 mb-2">{t('error')}</h4>
            <ul className="text-sm text-red-700 space-y-1">
              {Object.entries(errors).map(([key, message]) => (
                <li key={key} className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{key === 'global' ? message : `${key}: ${message}`}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          className={cn(
            'relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200',
            dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300',
            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && !disabled && fileInputRef.current?.click()}
          aria-label={t('selectFiles')}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={acceptedTypes.join(',')}
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={disabled}
            aria-hidden="true"
          />

          <Upload className="mx-auto h-10 w-10 text-gray-300 mb-3" aria-hidden="true" />
          <p className="text-base font-medium text-gray-900 mb-1">{t('dragDrop')}</p>
          <p className="text-gray-500 mb-3">{t('or')} <span className="text-indigo-600 underline">{t('selectFiles')}</span></p>
          <div className="text-xs text-gray-400 space-y-1 max-w-xs mx-auto">
            <p>{t('fileSizeLimit')}</p>
            <p>{t('maxFiles')}</p>
            <p>{t('supportedFormats')}</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {files.map(renderFileItem)}
          </div>
        )}

        {files.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" size="sm">
                {files.length} {files.length === 1 ? t('fileSelected') : t('filesSelected')}
              </Badge>
              <Badge variant="outline" size="sm">
                {selectedCount} {t('selected')}
              </Badge>
              {processedCount > 0 && (
                <Badge variant="success" size="sm">
                  {processedCount} {t('complete')}
                </Badge>
              )}
              <Badge variant="info" size="sm">
                {formatFileSize(totalSize)}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={onSelectAll} disabled={selectedCount === files.length || disabled}>
                {t('selectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onDeselectAll} disabled={selectedCount === 0 || disabled}>
                {t('deselectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onClearAll} className="text-red-600 hover:text-red-700" disabled={disabled}>
                <Trash2 className="h-3 w-3 mr-1" />
                {t('clearAll')}
              </Button>
            </div>
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-file-drop-zone>
      <div
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200',
          dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && !disabled && fileInputRef.current?.click()}
        aria-label={t('selectFiles')}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled}
          aria-hidden="true"
        />

        <FileImage className="mx-auto h-12 w-12 text-gray-300 mb-4" aria-hidden="true" />
        <p className="text-lg font-medium text-gray-900 mb-1">{t('dragDrop')}</p>
        <p className="text-gray-500 mb-4">{t('or')} <span className="text-indigo-600 underline">{t('selectFiles')}</span></p>
        <div className="text-sm text-gray-400 space-y-1">
          <p>{t('fileSizeLimit')}</p>
          <p>{t('totalSizeLimit')}</p>
          <p>{t('maxFiles')}</p>
          <p>{t('supportedFormats')}</p>
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4" role="alert">
          <h4 className="font-medium text-red-800 mb-2">{t('error')}</h4>
          <ul className="text-sm text-red-700 space-y-1">
            {Object.entries(errors).map(([key, message]) => (
              <li key={key} className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{key === 'global' ? message : `${key}: ${message}`}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" size="sm">
                {files.length} {files.length === 1 ? t('fileSelected') : t('filesSelected')}
              </Badge>
              <Badge variant="outline" size="sm">
                {selectedCount} {t('selected')}
              </Badge>
              {processedCount > 0 && (
                <Badge variant="success" size="sm">
                  {processedCount} {t('complete')}
                </Badge>
              )}
              {errorCount > 0 && (
                <Badge variant="danger" size="sm">
                  {errorCount} {t('error')}
                </Badge>
              )}
              <Badge variant="info" size="sm">
                {formatFileSize(totalSize)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onSelectAll} disabled={selectedCount === files.length || disabled}>
                {t('selectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onDeselectAll} disabled={selectedCount === 0 || disabled}>
                {t('deselectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onClearAll} className="text-red-600 hover:text-red-700" disabled={disabled}>
                <Trash2 className="h-4 w-4 mr-1" />
                {t('clearAll')}
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {files.map(renderFileItem)}
          </div>

          {totalSize > maxTotalSize * 0.8 && (
            <Progress
              value={totalSize}
              max={maxTotalSize}
              size="sm"
              label={t('totalSizeLimit')}
              variant={totalSize > maxTotalSize ? 'danger' : 'warning'}
            />
          )}
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        multiple
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      <style jsx global>{`
        @keyframes slide-down {
          from { opacity: 0; max-height: 0; }
          to { opacity: 1; max-height: 200px; }
        }
        .animate-slide-down { animation: slide-down 0.2s ease-out; }
      `}</style>
    </div>
  );
}