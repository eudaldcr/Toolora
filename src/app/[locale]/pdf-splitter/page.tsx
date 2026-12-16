'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FileText, Download, Trash2, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, Scissors, X, Archive } from 'lucide-react';
import { loadPDF, splitPDF, formatFileSize, validatePDFFile, extractPages } from '@/lib/pdf/utils';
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

interface PDFSplitterTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

export default function PDFSplitterPage() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('pdfSplitter');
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
  const pdfSplitterT: PDFSplitterTranslations = {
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
    ],
  };

  const [file, setFile] = useState<PDFFileInfo | null>(null);
  const [splitBlobs, setSplitBlobs] = useState<{ name: string; blob: Blob }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [splitMode, setSplitMode] = useState<'pages' | 'ranges' | 'every'>('pages');
  const [pageRanges, setPageRanges] = useState('');

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const newFile = e.target.files[0];
    const validationError = validatePDFFile(newFile);
    if (validationError) {
      setErrors([newFile.name + ': ' + validationError]);
      return;
    }

    try {
      const pdfInfo = await loadPDF(newFile);
      setFile({ ...pdfInfo, id: crypto.randomUUID() });
      setErrors([]);
      setSplitBlobs([]);
    } catch {
      setErrors(['Failed to load PDF']);
    }
    if (e.target) e.target.value = '';
  }, []);

  const handleFileRemove = useCallback(() => {
    setFile(null);
    setSplitBlobs([]);
    setErrors([]);
  }, []);

  const handlePageToggle = useCallback((pageIndex: number) => {
    if (!file) return;
    setFile(prev => prev ? {
      ...prev,
      pages: prev.pages.map(p => p.index === pageIndex ? { ...p, selected: !p.selected } : p)
    } : null);
    setSplitBlobs([]);
  }, [file]);

  const handleSelectAllPages = useCallback(() => {
    if (!file) return;
    setFile(prev => prev ? {
      ...prev,
      pages: prev.pages.map(p => ({ ...p, selected: true }))
    } : null);
    setSplitBlobs([]);
  }, [file]);

  const handleDeselectAllPages = useCallback(() => {
    if (!file) return;
    setFile(prev => prev ? {
      ...prev,
      pages: prev.pages.map(p => ({ ...p, selected: false }))
    } : null);
    setSplitBlobs([]);
  }, [file]);

  const handleSplit = useCallback(async () => {
    if (!file) return;
    const selectedPages = file.pages.filter(p => p.selected);
    if (selectedPages.length === 0) {
      setErrors(['No pages selected for splitting']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      let results: { name: string; blob: Blob }[] = [];

      if (splitMode === 'every') {
        // Split each selected page into separate PDF
        for (let i = 0; i < selectedPages.length; i++) {
          setProgress(Math.round((i / selectedPages.length) * 100));
          const pageBlob = await extractPages(file.file, [selectedPages[i].index]);
          results.push({
            name: `${file.name.replace('.pdf', '')}_page_${selectedPages[i].index + 1}.pdf`,
            blob: new Blob([pageBlob as unknown as BlobPart], { type: 'application/pdf' })
          });
        }
      } else if (splitMode === 'ranges' && pageRanges.trim()) {
        // Split by page ranges
        const ranges = pageRanges.split(',').map(r => r.trim());
        for (let i = 0; i < ranges.length; i++) {
          setProgress(Math.round((i / ranges.length) * 100));
          const range = ranges[i];
          const pageIndices: number[] = [];

          if (range.includes('-')) {
            const [start, end] = range.split('-').map(n => parseInt(n.trim(), 10) - 1);
            for (let p = start; p <= end && p < file.pageCount; p++) {
              if (file.pages[p]?.selected) pageIndices.push(p);
            }
          } else {
            const idx = parseInt(range, 10) - 1;
            if (idx >= 0 && idx < file.pageCount && file.pages[idx]?.selected) {
              pageIndices.push(idx);
            }
          }

          if (pageIndices.length > 0) {
            const pageBlob = await extractPages(file.file, pageIndices);
            results.push({
              name: `${file.name.replace('.pdf', '')}_range_${range.replace('-', '_')}.pdf`,
              blob: new Blob([pageBlob as unknown as BlobPart], { type: 'application/pdf' })
            });
          }
        }
      } else {
        // Default: single PDF with all selected pages
        const pageBlob = await extractPages(file.file, selectedPages.map(p => p.index));
        results.push({
          name: `${file.name.replace('.pdf', '')}_extracted.pdf`,
          blob: new Blob([pageBlob as unknown as BlobPart], { type: 'application/pdf' })
        });
      }

      setSplitBlobs(results);
      setProgress(100);
    } catch (error) {
      setErrors(['Split failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [file, splitMode, pageRanges]);

  const handleDownload = useCallback((blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const handleDownloadAll = useCallback(() => {
    if (splitBlobs.length === 0) return;
    if (splitBlobs.length === 1) {
      handleDownload(splitBlobs[0].blob, splitBlobs[0].name);
    } else {
      // Download all as ZIP
      import('jszip').then(JSZip => {
        const zip = new JSZip.default();
        splitBlobs.forEach(({ name, blob }) => {
          zip.file(name, blob);
        });
        zip.generateAsync({ type: 'blob' }).then(content => {
          handleDownload(content, `${file?.name.replace('.pdf', '')}_split.zip`);
        });
      });
    }
  }, [splitBlobs, file, handleDownload]);

  const totalPages = file?.pages.filter(p => p.selected).length || 0;
  const fileSize = file?.size || 0;

  const metrics: MetricItem[] = [
    { label: 'File', value: file ? '1' : '0', icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Total Pages', value: file?.pageCount || 0, icon: <FileText className="h-5 w-5 text-gray-500" /> },
    { label: 'Selected', value: totalPages, icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
    { label: 'Size', value: formatFileSize(fileSize), icon: <Download className="h-5 w-5 text-gray-500" /> },
  ];

  const renderPageRow = (page: PDFFileInfo['pages'][0]) => (
    <label key={page.index} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0">
      <input
        type="checkbox"
        checked={page.selected}
        onChange={() => handlePageToggle(page.index)}
        className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
      />
      <span className="text-sm font-medium text-gray-900 w-12">Page {page.index + 1}</span>
      <span className="text-xs text-gray-500">{Math.round(page.width)}×{Math.round(page.height)}pt</span>
    </label>
  );

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'PDF Tools', href: '/tools/pdf' },
    { label: pdfSplitterT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={pdfSplitterT.title}
      subtitle={pdfSplitterT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => document.getElementById('pdf-split-upload')?.click()} disabled={isProcessing || !!file}>
                <FileText className="h-4 w-4 mr-2" />
                Add PDF
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleFileRemove} disabled={!file || isProcessing}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
              id="pdf-split-upload"
              disabled={isProcessing || !!file}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Split Options" description="">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Split Mode</label>
                <div className="space-y-2">
                  {([
                    { value: 'pages', label: 'Selected pages → single PDF', desc: 'Extract all selected pages into one file' },
                    { value: 'every', label: 'Each page → separate PDF', desc: 'Create one file per selected page' },
                    { value: 'ranges', label: 'Custom ranges → separate PDFs', desc: 'e.g., 1-3, 5, 7-9' },
                  ] as const).map(opt => (
                    <label key={opt.value} className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border transition-colors hover:bg-gray-50">
                      <input
                        type="radio"
                        name="split-mode"
                        value={opt.value}
                        checked={splitMode === opt.value}
                        onChange={() => setSplitMode(opt.value)}
                        className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{opt.label}</p>
                        <p className="text-xs text-gray-500">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {splitMode === 'ranges' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Page Ranges</label>
                  <input
                    type="text"
                    value={pageRanges}
                    onChange={(e) => setPageRanges(e.target.value)}
                    placeholder="e.g., 1-3, 5, 7-9"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Comma-separated ranges. Only selected pages will be included.</p>
                </div>
              )}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="File Info" description="">
            {file ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Name</span>
                  <span className="font-medium text-gray-900 truncate pr-2">{file.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Pages</span>
                  <span className="font-medium text-gray-900">{file.pageCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Selected</span>
                  <span className="font-medium text-gray-900 text-green-600">{totalPages}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Size</span>
                  <span className="font-medium text-gray-900">{formatFileSize(file.size)}</span>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No file loaded</p>
            )}
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="PDF Pages"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
              id="pdf-split-upload-main"
              disabled={isProcessing || !!file}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('pdf-split-upload-main')?.click()} disabled={isProcessing || !!file}>
              <FileText className="h-3 w-3 mr-1" />
              Add PDF
            </Button>
          </div>
        }
        emptyState={
          <>
            <Scissors className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Drag and drop a PDF file or click "Add PDF"</p>
            <p className="text-sm mt-1">Files are processed locally in your browser</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {file && expanded && (
          <div className="mb-4 border border-gray-200 rounded-lg overflow-hidden bg-white">
            <div className="px-3 py-2 flex items-center justify-between text-xs text-gray-500 bg-gray-50 border-b border-gray-200">
              <span>Select pages to extract</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={handleSelectAllPages} className="text-xs">Select All</Button>
                <Button variant="ghost" size="sm" onClick={handleDeselectAllPages} className="text-xs">Deselect All</Button>
              </div>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {file.pages.map(renderPageRow)}
            </div>
          </div>
        )}

        {file && !expanded && (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
            <div className="px-4 py-3 flex items-center justify-between bg-gray-50 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-indigo-600" />
                <div>
                  <p className="font-medium text-gray-900 truncate max-w-md">{file.name}</p>
                  <p className="text-sm text-gray-500">{file.pageCount} pages • {formatFileSize(file.size)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" size="sm">{totalPages} selected</Badge>
                <Button variant="ghost" size="sm" onClick={() => setExpanded(true)}>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {!file && null}
      </WorkspacePreview>

      <WorkspacePreview
        title="Split & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: splitBlobs.length > 0 ? 'Ready' : totalPages > 0 ? 'Ready to split' : 'Select pages', icon: splitBlobs.length > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : totalPages > 0 ? <Scissors className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Output Files', value: splitBlobs.length || (splitMode === 'every' ? totalPages : splitMode === 'ranges' ? pageRanges.split(',').length : 1), icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Pages Total', value: totalPages, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: splitBlobs.length > 0 ? 'Total Size' : '—', value: splitBlobs.length > 0 ? formatFileSize(splitBlobs.reduce((sum, f) => sum + f.blob.size, 0)) : '—', icon: <Download className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <Scissors className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Select pages and choose a split mode</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Splitting PDF..."
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : splitBlobs.length > 0 ? (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <div>
                    <p className="font-medium text-green-800">Split Complete</p>
                    <p className="text-sm text-green-700">{splitBlobs.length} file(s) created</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {splitBlobs.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-sm text-gray-500">{formatFileSize(item.blob.size)}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleDownload(item.blob, item.name)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="lg" onClick={handleDownloadAll} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download All {splitBlobs.length > 1 ? 'as ZIP' : ''}
              </Button>
              <Button variant="outline" onClick={() => setSplitBlobs([])}>
                Split Again
              </Button>
            </div>
          </div>
        ) : totalPages > 0 ? (
          <Button size="lg" className="w-full" onClick={handleSplit} disabled={isProcessing}>
            <Scissors className="h-5 w-5 mr-2" />
            Split {splitMode === 'every' ? totalPages + ' Pages' : 'Selected Pages'}
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {pdfSplitterT.features.map((feature, index) => (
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
            {pdfSplitterT.useCases.map((useCase, index) => (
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
            {pdfSplitterT.faq.map((faq, index) => (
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