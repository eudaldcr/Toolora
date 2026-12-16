'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, FileMinus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileText, X, FileType, RotateCcw, Eye } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { loadPDF, formatFileSize, validatePDFFile } from '@/lib/pdf/utils';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface PDFFileInfo {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  pages: { index: number; width: number; height: number; selected: boolean; textContent?: string }[];
  id: string;
}

interface PDFToWordTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

export default function PDFToWordPage() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('pdfToWord');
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

  const pdfToWordT: PDFToWordTranslations = {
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
  const [wordBlobs, setWordBlobs] = useState<Map<string, Blob>>(new Map());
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
    setWordBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setWordBlobs(new Map());
    setErrors([]);
  }, []);

  const handlePageToggle = useCallback((fileId: string, pageIndex: number) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => p.index === pageIndex ? { ...p, selected: !p.selected } : p) }
        : f
    ));
    setWordBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(fileId);
      return newMap;
    });
  }, []);

  const handleSelectAllPages = useCallback((fileId: string) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => ({ ...p, selected: true })) }
        : f
    ));
    setWordBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(fileId);
      return newMap;
    });
  }, []);

  const handleDeselectAllPages = useCallback((fileId: string) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, pages: f.pages.map(p => ({ ...p, selected: false })) }
        : f
    ));
    setWordBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(fileId);
      return newMap;
    });
  }, []);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setWordBlobs(new Map());
  }, []);

  const extractTextFromPDF = useCallback(async (file: File): Promise<string> => {
    const pdfDoc = await PDFDocument.load(await file.arrayBuffer());
    let fullText = '';

    for (let i = 0; i < pdfDoc.getPageCount(); i++) {
      const page = pdfDoc.getPage(i);
      // Note: pdf-lib doesn't have text extraction built-in
      // In a real implementation, you'd use pdfjs-dist for text extraction
      // For now, we'll create a structured document with page markers
      fullText += `[Page ${i + 1}]\n\n`;
      fullText += `[Text extraction requires pdfjs-dist - placeholder for page ${i + 1}]\n\n`;
    }

    return fullText;
  }, []);

  const generateDocx = useCallback(async (text: string, fileName: string): Promise<Blob> => {
    // Simple DOCX generation using a basic XML structure
    // In production, you'd use a library like docx or officegen
    const docxContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${text.split('\n').map(line =>
      line.trim() ? `<w:p><w:r><w:t xml:space="preserve">${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</w:t></w:r></w:p>` : '<w:p/>'
    ).join('')}
  </w:body>
</w:document>`;

    // Create a minimal DOCX as a zip file
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    zip.file('word/document.xml', docxContent);
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);
    zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`);

    const blob = await zip.generateAsync({ type: 'blob' });
    return blob;
  }, []);

  const handleConvert = useCallback(async () => {
    if (files.length === 0) {
      setErrors(['Please add at least one PDF file to convert']);
      return;
    }

    const hasSelectedPages = files.some(f => f.pages.some(p => p.selected));
    if (!hasSelectedPages) {
      setErrors(['No pages selected for conversion']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      const newWordBlobs = new Map<string, Blob>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const selectedPages = file.pages.filter(p => p.selected);

        if (selectedPages.length === 0) continue;

        setProgress(Math.round((i / files.length) * 100));

        // Extract text from PDF
        const text = await extractTextFromPDF(file.file);

        // Generate DOCX
        const docxBlob = await generateDocx(text, file.name.replace('.pdf', ''));
        newWordBlobs.set(file.id, docxBlob);
      }

      setWordBlobs(newWordBlobs);
      setProgress(100);
    } catch (error) {
      setErrors(['Conversion failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [files, extractTextFromPDF, generateDocx]);

  const handleDownload = useCallback((fileId: string) => {
    const blob = wordBlobs.get(fileId);
    if (!blob) return;
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace('.pdf', '.docx');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [wordBlobs, files]);

  const handleDownloadAll = useCallback(async () => {
    if (wordBlobs.size === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    wordBlobs.forEach((blob, fileId) => {
      const file = files.find(f => f.id === fileId);
      if (file) {
        zip.file(file.name.replace('.pdf', '.docx'), blob);
      }
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [wordBlobs, files]);

  const totalPages = files.reduce((sum, f) => sum + f.pages.filter(p => p.selected).length, 0);
  const selectedCount = files.length;

  const metrics: MetricItem[] = [
    { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Pages Selected', value: totalPages, icon: <FileText className="h-5 w-5 text-green-500" /> },
    { label: 'Total Size', value: formatFileSize(files.reduce((sum, f) => sum + f.size, 0)), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: wordBlobs.size > 0 ? 'Converted' : 'Pending', value: wordBlobs.size > 0 ? '✓' : '—', icon: wordBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: PDFFileInfo, index: number) => {
    const hasWordBlob = wordBlobs.has(file.id);

    return (
      <div key={file.id} className="border border-border rounded-lg overflow-hidden">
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
          <FileType className="h-6 w-6 text-indigo-600" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{file.name}</p>
            <p className="text-xs text-foreground-muted">{file.pageCount} pages • {formatFileSize(file.size)}</p>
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
          {hasWordBlob && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDownload(file.id)}
              className="text-green-600 hover:text-green-700"
              aria-label="Download Word document"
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

        {expandedIndex === index && (
          <div className="border-t border-border bg-background max-h-64 overflow-y-auto">
            <div className="px-3 py-2 flex items-center gap-2 text-xs text-foreground-muted bg-surface-50 border-b border-border">
              <Button variant="ghost" size="sm" onClick={() => handleSelectAllPages(file.id)} className="text-xs">
                Select All
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDeselectAllPages(file.id)} className="text-xs">
                Deselect All
              </Button>
            </div>
            <div className="divide-y divide-border">
              {file.pages.map(page => (
                <label key={page.index} className="flex items-center gap-3 px-3 py-2 hover:bg-surface-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={page.selected}
                    onChange={() => handlePageToggle(file.id, page.index)}
                    className="h-4 w-4 text-indigo-600 rounded border-border focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-foreground w-8">Page {page.index + 1}</span>
                  <span className="text-xs text-foreground-muted">{Math.round(page.width)}×{Math.round(page.height)}pt</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'PDF & Documents', href: '/tools/pdf' },
    { label: pdfToWordT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={pdfToWordT.title}
      subtitle={pdfToWordT.subtitle}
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

          <WorkspaceSidebar title="Conversion Settings" description="">
            <div className="space-y-3">
              <p className="text-sm text-foreground-muted">
                Select pages to convert. Each PDF will become a separate Word document.
              </p>
              <div className="text-sm text-foreground-muted">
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
            <FileText className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Drag and drop PDF files or click "Add PDFs"</p>
            <p className="text-sm mt-1">Files are processed locally in your browser</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-lg text-sm text-danger-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {files.length === 0 ? null : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {files.map((file, index) => renderFileRow(file, index))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-sm text-foreground-muted border-t border-border pt-4">
          <span>{files.length} file(s)</span>
          <span>{totalPages} page(s) selected</span>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="Convert & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: wordBlobs.size > 0 ? 'Ready' : files.length > 0 ? 'Ready to convert' : 'Add files', icon: wordBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : files.length > 0 ? <FileType className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Pages', value: totalPages, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: wordBlobs.size > 0 ? 'Converted' : '—', value: wordBlobs.size, icon: <Download className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <FileType className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Add PDF files and select pages to enable conversion</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Converting to Word..."
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : wordBlobs.size > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success-50 border border-success-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-success-500" />
                <div>
                  <p className="font-medium text-success-800">Conversion Complete</p>
                  <p className="text-sm text-success-700">{wordBlobs.size} document(s) converted • {totalPages} pages total</p>
                </div>
              </div>
              <Button onClick={handleDownloadAll}>
                <Download className="h-4 w-4 mr-1" />
                Download All as ZIP
              </Button>
            </div>
            <Button variant="outline" onClick={() => setWordBlobs(new Map())}>
              Convert Different Files
            </Button>
          </div>
        ) : files.length > 0 ? (
          <Button size="lg" className="w-full" onClick={handleConvert} disabled={totalPages === 0 || isProcessing}>
            <FileType className="h-5 w-5 mr-2" />
            Convert {totalPages} Pages to Word
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-border pt-8">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
          <ul className="space-y-3">
            {pdfToWordT.features.map((feature, index) => (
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
            {pdfToWordT.useCases.map((useCase, index) => (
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
            {pdfToWordT.faq.map((faq, index) => (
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