'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, FileMinus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileText, X } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { loadPDF, mergePDFs, formatFileSize, validatePDFFile } from '@/lib/pdf/utils';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, ResultList, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface PDFFileInfo {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  pages: { index: number; width: number; height: number; selected: boolean }[];
  id: string;
}

interface PDFMergerTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface PdfMergerClientProps {
  locale: string;
}

export default function PdfMergerClient({ locale }: PdfMergerClientProps) {
  const t = useTranslations('pdfMerger');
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

  // Build translation object - next-intl v4: call t() for each key
  const pdfMergerT: PDFMergerTranslations = {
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

  const [files, setFiles] = useState<PDFFileInfo[]>([]);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const handleFilesChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    const newErrors: string[] = [];

    for (const file of newFiles) {
      const validationError = validatePDFFile(file);
      if (validationError) {
        newErrors.push(`${file.name}: ${validationError}`);
        continue;
      }

      if (files.some(f => f.name === file.name && f.size === file.size)) {
        newErrors.push(`${file.name}: Already added`);
        continue;
      }

      try {
        const pdfInfo = await loadPDF(file);
        setFiles(prev => [...prev, { ...pdfInfo, id: crypto.randomUUID() }]);
      } catch {
        newErrors.push(`${file.name}: Failed to load PDF`);
      }
    }

    if (newErrors.length > 0) {
      setErrors(prev => [...prev, ...newErrors]);
    }
    if (e.target) e.target.value = '';
  }, [files]);

  const handleFileRemove = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    setMergedBlob(null);
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setMergedBlob(null);
    setErrors([]);
  }, []);

  const handlePageToggle = useCallback((fileId: string, pageIndex: number) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => p.index === pageIndex ? { ...p, selected: !p.selected } : p) }
        : f
    ));
    setMergedBlob(null);
  }, []);

  const handleSelectAllPages = useCallback((fileId: string) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => ({ ...p, selected: true })) }
        : f
    ));
    setMergedBlob(null);
  }, []);

  const handleDeselectAllPages = useCallback((fileId: string) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => ({ ...p, selected: false })) }
        : f
    ));
    setMergedBlob(null);
  }, []);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setMergedBlob(null);
  }, []);

  const handleMerge = useCallback(async () => {
    if (files.length < 2) {
      setErrors(['Please add at least 2 PDF files to merge']);
      return;
    }

    const hasSelectedPages = files.some(f => f.pages.some(p => p.selected));
    if (!hasSelectedPages) {
      setErrors(['No pages selected for merging']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      const merged = await mergePDFs(files);
      setMergedBlob(new Blob([merged as unknown as BlobPart], { type: 'application/pdf' }));
      setProgress(100);
    } catch (error) {
      setErrors(['Merge failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [files]);

  const handleDownload = useCallback(() => {
    if (!mergedBlob) return;
    const url = URL.createObjectURL(mergedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merged-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [mergedBlob]);

  const totalPages = files.reduce((sum, f) => sum + f.pages.filter(p => p.selected).length, 0);
  const selectedCount = files.length;

  const metrics: MetricItem[] = [
    { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Pages Selected', value: totalPages, icon: <FileText className="h-5 w-5 text-green-500" /> },
    { label: 'Total Size', value: formatFileSize(files.reduce((sum, f) => sum + f.size, 0)), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: mergedBlob ? 'Ready' : 'Pending', value: mergedBlob ? '✓' : '—', icon: mergedBlob ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: PDFFileInfo, index: number) => (
    <div key={file.id} className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 p-3 bg-gray-50">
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
        <FileText className="h-6 w-6 text-indigo-600" />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">{file.name}</p>
          <p className="text-xs text-gray-500">{file.pageCount} pages • {formatFileSize(file.size)}</p>
        </div>
        <Badge variant="outline" size="sm">
          {file.pages.filter(p => p.selected).length}/{file.pageCount} selected
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
          className={expandedIndex === index ? 'text-indigo-600' : ''}
        >
          {expandedIndex === index ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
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

      {expandedIndex === index && (
        <div className="border-t border-gray-200 bg-white max-h-64 overflow-y-auto">
          <div className="px-3 py-2 flex items-center gap-2 text-xs text-gray-500 bg-gray-50 border-b border-gray-200">
            <Button variant="ghost" size="sm" onClick={() => handleSelectAllPages(file.id)} className="text-xs">
              Select All
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleDeselectAllPages(file.id)} className="text-xs">
              Deselect All
            </Button>
          </div>
          <div className="divide-y divide-gray-100">
            {file.pages.map(page => (
              <label key={page.index} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={page.selected}
                  onChange={() => handlePageToggle(file.id, page.index)}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-900 w-8">Page {page.index + 1}</span>
                <span className="text-xs text-gray-500">{Math.round(page.width)}×{Math.round(page.height)}pt</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderResultRow = () => null;

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'PDF Tools', href: `/${locale}/tools/pdf` },
    { label: pdfMergerT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={pdfMergerT.title}
      subtitle={pdfMergerT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => document.getElementById('pdf-upload')?.click()} disabled={isProcessing}>
                <FilePlus className="h-4 w-4 mr-2" />
                Add PDFs
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0 || isProcessing}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
            <input
              type="file"
              accept=".pdf"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="pdf-upload"
              disabled={isProcessing}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Merge Settings" description="">
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Drag files to reorder. Click chevron to expand and select pages.
              </p>
              <div className="text-sm text-gray-500">
                {files.length} file(s) • {totalPages} page(s) selected
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="PDF Files"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".pdf"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="pdf-upload-main"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('pdf-upload-main')?.click()} disabled={isProcessing}>
              <FilePlus className="h-3 w-3 mr-1" />
              Add PDFs
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Drag and drop PDF files or click "Add PDFs"</p>
            <p className="text-sm mt-1">Files are processed locally in your browser</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {files.length === 0 ? null : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {files.map((file, index) => renderFileRow(file, index))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-sm text-gray-600 border-t border-gray-200 pt-4">
          <span>{files.length} file(s)</span>
          <span>{totalPages} page(s) selected</span>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="Merge & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: mergedBlob ? 'Ready' : files.length >= 2 ? 'Ready to merge' : 'Add more files', icon: mergedBlob ? <CheckCircle className="h-5 w-5 text-green-500" /> : files.length >= 2 ? <FilePlus className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Pages', value: totalPages, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: mergedBlob ? 'Size' : '—', value: mergedBlob ? formatFileSize(mergedBlob.size) : '—', icon: <Download className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Add at least 2 PDF files to enable merging</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Merging PDFs..."
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : mergedBlob ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-green-500" />
                <div>
                  <p className="font-medium text-green-800">Merge Complete</p>
                  <p className="text-sm text-green-700">{totalPages} pages • {formatFileSize(mergedBlob.size)}</p>
                </div>
              </div>
              <Button onClick={handleDownload}>
                <Download className="h-4 w-4 mr-1" />
                Download Merged PDF
              </Button>
            </div>
            <Button variant="outline" onClick={() => setMergedBlob(null)}>
              Merge Different Files
            </Button>
          </div>
        ) : files.length >= 2 ? (
          <Button size="lg" className="w-full" onClick={handleMerge} disabled={totalPages === 0 || isProcessing}>
            <FilePlus className="h-5 w-5 mr-2" />
            Merge {totalPages} Pages
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {pdfMergerT.features.map((feature, index) => (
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
            {pdfMergerT.useCases.map((useCase, index) => (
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
            {pdfMergerT.faq.map((faq, index) => (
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