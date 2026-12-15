'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle, FileImage, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { limits } from '@/config';
import { ImageFile } from '@/types';
import { formatFileSize, validateImageFile, createImagePreview } from '@/lib/image/utils';
import { useTranslations } from 'next-intl';

interface FileUploadProps {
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
}

export function FileUpload({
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
}: FileUploadProps) {
  const t = useTranslations('common');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const selectedCount = files.filter(f => f.selected).length;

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
      setErrors(prev => ({ ...prev, global: t('maxFiles') }));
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
        newErrors[file.name] = `Total size would exceed ${formatFileSize(maxTotalSize)}`;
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
  };

  const handleSelect = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file) onFileSelect(file);
  };

  return (
    <div className="space-y-4">
      <div
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200
          ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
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
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{key === 'global' ? message : `${key}: ${message}`}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="outline" size="sm">
                {files.length} {files.length === 1 ? t('fileSelected') : t('filesSelected')}
              </Badge>
              <Badge variant="outline" size="sm">
                {selectedCount} {t('selected')}
              </Badge>
              <Badge variant="info" size="sm">
                {formatFileSize(totalSize)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onSelectAll} disabled={selectedCount === files.length}>
                {t('selectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onDeselectAll} disabled={selectedCount === 0}>
                {t('deselectAll')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onClearAll} className="text-red-600 hover:text-red-700">
                {t('clearAll')}
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {files.map(file => (
              <div
                key={file.id}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border transition-colors
                  ${file.selected ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-200'}
                  ${file.error ? 'border-red-200 bg-red-50' : ''}
                `}
              >
                <input
                  type="checkbox"
                  checked={file.selected}
                  onChange={() => handleSelect(file.id)}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  aria-label={file.selected ? t('deselectAll') : t('selectAll')}
                />
                <img
                  src={file.preview}
                  alt=""
                  className="h-12 w-12 object-cover rounded-lg"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)} • {file.type}</p>
                  {file.error && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      {file.error}
                    </p>
                  )}
                </div>
                {file.processed && (
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <CheckCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{formatFileSize(file.processed.size)}</span>
                    <Badge variant="success" size="sm">
                      {Math.round(((file.size - file.processed.size) / file.size) * 100)}%
                    </Badge>
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(file.id)}
                  className="text-gray-400 hover:text-red-600"
                  aria-label={t('removeFile')}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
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
    </div>
  );
}