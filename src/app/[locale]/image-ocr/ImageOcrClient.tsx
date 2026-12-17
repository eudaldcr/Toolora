'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileImage, X, ScanText, Copy, Eye, Maximize2, Minimize2, FileText, Settings, Image, Hash, Share2, ExternalLink, RotateCcw, Languages, Globe } from 'lucide-react';
import { formatFileSize, validateImageFile } from '@/lib/pdf/utils';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem, CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface ImageFileInfo {
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  type: string;
  previewUrl: string;
  id: string;
}

interface OCRResult {
  text: string;
  confidence: number;
  language: string;
}

interface ImageOcrTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

const SUPPORTED_LANGUAGES = [
  { code: 'eng', name: 'English' },
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
  { code: 'deu', name: 'German' },
  { code: 'ita', name: 'Italian' },
  { code: 'por', name: 'Portuguese' },
  { code: 'chi_sim', name: 'Chinese (Simplified)' },
  { code: 'chi_tra', name: 'Chinese (Traditional)' },
  { code: 'jpn', name: 'Japanese' },
  { code: 'kor', name: 'Korean' },
  { code: 'rus', name: 'Russian' },
  { code: 'ara', name: 'Arabic' },
  { code: 'hin', name: 'Hindi' },
] as const;

export default function ImageOcrClient() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('imageOcr');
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

  const imageOcrT: ImageOcrTranslations = {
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

  const [files, setFiles] = useState<ImageFileInfo[]>([]);
  const [ocrResults, setOcrResults] = useState<Map<string, OCRResult>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['eng']);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const workerRef = useRef<any>(null);

  const handleFilesChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    const newErrors: string[] = [];

    for (const file of newFiles) {
      const validationError = validateImageFile(file);
      if (validationError) {
        newErrors.push(`${file.name}: ${validationError}`);
        continue;
      }

      if (files.some(f => f.name === file.name && f.size === file.size)) {
        newErrors.push(`${file.name}: Already added`);
        continue;
      }

      try {
        const previewUrl = URL.createObjectURL(file);
        const dimensions = await getImageDimensions(previewUrl);

        setFiles(prev => [...prev, {
          file,
          name: file.name,
          size: file.size,
          width: dimensions.width,
          height: dimensions.height,
          type: file.type,
          previewUrl,
          id: crypto.randomUUID()
        }]);
      } catch {
        newErrors.push(`${file.name}: Failed to load image`);
      }
    }

    if (newErrors.length > 0) {
      setErrors(prev => [...prev, ...newErrors]);
    }
    if (e.target) e.target.value = '';
  }, [files]);

  const getImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.src = url;
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => reject(new Error('Failed to load image'));
    });
  };

  const handleFileRemove = useCallback((id: string) => {
    const file = files.find(f => f.id === id);
    if (file) {
      URL.revokeObjectURL(file.previewUrl);
    }
    setFiles(prev => prev.filter(f => f.id !== id));
    setOcrResults(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, [files]);

  const handleClearAll = useCallback(() => {
    files.forEach(f => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
    setOcrResults(new Map());
    setErrors([]);
  }, [files]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setOcrResults(new Map());
  }, []);

  const initTesseract = useCallback(async () => {
    if (workerRef.current) return workerRef.current;

    try {
      const Tesseract = (await import('tesseract.js')).default;
      const worker = await Tesseract.createWorker();
      workerRef.current = worker;
      return worker;
    } catch (error) {
      throw new Error('Failed to initialize Tesseract.js: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }, []);

  const performOCR = useCallback(async (imageUrl: string, languages: string[]): Promise<OCRResult> => {
    const worker = await initTesseract();
    const langString = languages.join('+');

    await worker.loadLanguage(langString);
    await worker.initialize(langString);

    const { data } = await worker.recognize(imageUrl);

    return {
      text: data.text,
      confidence: data.confidence,
      language: langString
    };
  }, [initTesseract]);

  const handleOCR = useCallback(async () => {
    if (files.length === 0) {
      setErrors(['Please add at least one image to process']);
      return;
    }

    if (selectedLanguages.length === 0) {
      setErrors(['Please select at least one language']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      const newResults = new Map<string, OCRResult>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round((i / files.length) * 100));

        const result = await performOCR(file.previewUrl, selectedLanguages);
        newResults.set(file.id, result);
      }

      setOcrResults(newResults);
      setProgress(100);
    } catch (error) {
      setErrors(['OCR failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [files, selectedLanguages, performOCR]);

  const handleDownload = useCallback((fileId: string) => {
    const result = ocrResults.get(fileId);
    if (!result) return;
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    const blob = new Blob([result.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.(png|jpg|jpeg|webp|gif|bmp|tiff)$/i, '.txt');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [ocrResults, files]);

  const handleDownloadAll = useCallback(async () => {
    if (ocrResults.size === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    ocrResults.forEach((result, fileId) => {
      const file = files.find(f => f.id === fileId);
      if (file) {
        zip.file(file.name.replace(/\.(png|jpg|jpeg|webp|gif|bmp|tiff)$/i, '.txt'), result.text);
      }
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-results-${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [ocrResults, files]);

  const copyText = useCallback((text: string, fileName: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(fileName);
      setTimeout(() => setCopiedText(null), 2000);
    });
  }, []);

  useEffect(() => {
    return () => {
      files.forEach(f => URL.revokeObjectURL(f.previewUrl));
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [files]);

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const totalChars = Array.from(ocrResults.values()).reduce((sum, r) => sum + r.text.length, 0);

  const metrics: MetricItem[] = [
    { label: 'Images', value: files.length, icon: <FileImage className="h-5 w-5 text-indigo-500" /> },
    { label: 'Total Size', value: formatFileSize(totalSize), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: 'Languages', value: selectedLanguages.length, icon: <Globe className="h-5 w-5 text-green-500" /> },
    { label: ocrResults.size > 0 ? 'Extracted' : 'Pending', value: ocrResults.size > 0 ? '✓' : '—', icon: ocrResults.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: ImageFileInfo, index: number) => {
    const hasResult = ocrResults.has(file.id);
    const result = ocrResults.get(file.id);
    const isCopied = copiedText === file.name;

    return (
      <div key={file.id} className="border border-border rounded-lg overflow-hidden group">
        <div className="flex items-center gap-3 p-3 bg-surface-50">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReorder(index, index - 1)}
            disabled={index === 0 || isProcessing}
            aria-label="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReorder(index, index + 1)}
            disabled={index === files.length - 1 || isProcessing}
            aria-label="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
          <img src={file.previewUrl} alt="" className="h-16 w-24 object-cover rounded border border-border" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{file.name}</p>
            <p className="text-xs text-foreground-muted">
              {formatFileSize(file.size)} • {file.width}×{file.height}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {hasResult && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyText(result!.text, file.name)}
                className={isCopied ? 'text-green-600' : ''}
                aria-label="Copy extracted text"
              >
                {isCopied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            )}
            {hasResult && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(file.id)}
                className="text-green-600 hover:text-green-700"
                aria-label="Download text file"
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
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

        {hasResult && result && (
          <div className="border-t border-border bg-background p-3 max-h-64 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-foreground-muted">Extracted Text</span>
              <div className="flex items-center gap-1 text-xs text-foreground-muted">
                <Languages className="h-3 w-3" />
                <span>{result.language}</span>
                <span>•</span>
                <span>{Math.round(result.confidence)}% confidence</span>
              </div>
            </div>
            <pre className="text-sm text-foreground font-mono whitespace-pre-wrap break-words max-h-48 overflow-y-auto p-2 bg-surface-50 rounded border border-border">
              {result.text || '(no text detected)'}
            </pre>
          </div>
        )}
      </div>
    );
  };

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'OCR & Text', href: '/tools/ocr' },
    { label: imageOcrT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={imageOcrT.title}
      subtitle={imageOcrT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => document.getElementById('image-upload')?.click()} disabled={isProcessing}>
                <FilePlus className="h-4 w-4 mr-2" />
                Add Images
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0 || isProcessing}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="image-upload"
              disabled={isProcessing}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="OCR Languages" description="">
            <div className="space-y-3">
              <p className="text-sm text-foreground-muted">Select languages for better accuracy (multi-language supported)</p>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                {SUPPORTED_LANGUAGES.map(lang => (
                  <label key={lang.code} className="inline-flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-full cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedLanguages.includes(lang.code)}
                      onChange={(e) => setSelectedLanguages(prev =>
                        e.target.checked ? [...prev, lang.code] : prev.filter(l => l !== lang.code)
                      )}
                      className="h-4 w-4 text-indigo-600 border-border focus:ring-indigo-500 rounded"
                    />
                    <span className="text-sm text-foreground">{lang.name}</span>
                  </label>
                ))}
              </div>
              <div className="text-sm text-foreground-muted pt-2 border-t border-border">
                {files.length} image(s) • {selectedLanguages.length} language(s) selected
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Images"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="image-upload-main"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('image-upload-main')?.click()} disabled={isProcessing}>
              <FilePlus className="h-3 w-3 mr-1" />
              Add Images
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileImage className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Drag and drop images or screenshots</p>
            <p className="text-sm mt-1">PNG, JPG, WebP, GIF, BMP, TIFF • Max 20MB</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-lg text-sm text-danger-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {files.length === 0 ? null : (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            {files.map((file, index) => renderFileRow(file, index))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-sm text-foreground-muted border-t border-border pt-4">
          <span>{files.length} image(s)</span>
          <span>{selectedLanguages.length} language(s)</span>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="Results & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: ocrResults.size > 0 ? 'Ready' : files.length > 0 ? 'Ready to process' : 'Add images', icon: ocrResults.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : files.length > 0 ? <ScanText className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Processed', value: ocrResults.size, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Characters', value: totalChars.toLocaleString(), icon: <FileText className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <ScanText className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Add images and select languages to extract text</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Running OCR..."
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : ocrResults.size > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success-50 border border-success-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-success-500" />
                <div>
                  <p className="font-medium text-success-800">OCR Complete</p>
                  <p className="text-sm text-success-700">{ocrResults.size} image(s) processed • {totalChars.toLocaleString()} characters extracted</p>
                </div>
              </div>
              <Button onClick={handleDownloadAll}>
                <Download className="h-4 w-4 mr-1" />
                Download All as ZIP
              </Button>
            </div>
            <Button variant="outline" onClick={() => setOcrResults(new Map())}>
              Process Different Images
            </Button>
          </div>
        ) : files.length > 0 ? (
          <Button size="lg" className="w-full" onClick={handleOCR} disabled={files.length === 0 || selectedLanguages.length === 0 || isProcessing}>
            <ScanText className="h-5 w-5 mr-2" />
            Extract Text from {files.length} Image(s)
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-border pt-8">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
          <ul className="space-y-3">
            {imageOcrT.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success-500 flex-shrink-0 mt-0.5" />
                <span className="text-foreground-muted">{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Use Cases</h2>
          <ul className="space-y-3">
            {imageOcrT.useCases.map((useCase, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span className="text-foreground-muted">{useCase}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">FAQ</h2>
          <div className="space-y-4">
            {imageOcrT.faq.map((faq, index) => (
              <details key={index} className="group bg-background border border-border rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <h3 className="text-heading-sm font-medium text-foreground pr-4">{faq.question}</h3>
                  <ChevronRight className="h-5 w-5 text-foreground-muted group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-6 pb-6 border-t border-border">
                  <p className="text-foreground-muted">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}