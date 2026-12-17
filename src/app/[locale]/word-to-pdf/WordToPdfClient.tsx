'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, FileMinus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileText, X, FileType, RotateCcw, Eye, FileInput } from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { formatFileSize, validatePDFFile } from '@/lib/pdf/utils';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem, CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface WordFileInfo {
  file: File;
  name: string;
  size: number;
  textContent: string;
  id: string;
}

interface WordToPdfTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface WordToPdfClientProps {
  locale: string;
}

export default function WordToPdfClient({ locale }: WordToPdfClientProps) {
  const t = useTranslations('wordToPdf');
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

  const wordToPdfT: WordToPdfTranslations = {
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

  const [files, setFiles] = useState<WordFileInfo[]>([]);
  const [pdfBlobs, setPdfBlobs] = useState<Map<string, Blob>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFilesChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    const newErrors: string[] = [];

    for (const file of newFiles) {
      if (!['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'].includes(file.type)) {
        newErrors.push(`${file.name}: Unsupported file type (only .docx, .doc, .txt)`);
        continue;
      }

      if (file.size > 50 * 1024 * 1024) {
        newErrors.push(`${file.name}: File too large (max 50MB)`);
        continue;
      }

      if (files.some(f => f.name === file.name && f.size === file.size)) {
        newErrors.push(`${file.name}: Already added`);
        continue;
      }

      try {
        let textContent = '';
        if (file.type === 'text/plain') {
          textContent = await file.text();
        } else {
          // For .docx files, we'd need a library like mammoth.js
          // For now, we'll use a placeholder
          textContent = `[Content from ${file.name} - requires mammoth.js for full extraction]\n\nThis is a placeholder. In production, use mammoth.js to extract text from DOCX files.`;
        }

        setFiles(prev => [...prev, { file, name: file.name, size: file.size, textContent, id: crypto.randomUUID() }]);
      } catch {
        newErrors.push(`${file.name}: Failed to read file`);
      }
    }

    if (newErrors.length > 0) {
      setErrors(prev => [...prev, ...newErrors]);
    }
    if (e.target) e.target.value = '';
  }, [files]);

  const handleFileRemove = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    setPdfBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setPdfBlobs(new Map());
    setErrors([]);
  }, []);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setPdfBlobs(new Map());
  }, []);

  const generatePdfFromText = useCallback(async (text: string): Promise<Uint8Array> => {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontSize = 11;
    const lineHeight = fontSize * 1.4;
    const margin = 50;
    const pageWidth = 595.28; // A4 width in points
    const pageHeight = 841.89; // A4 height in points
    const usableWidth = pageWidth - 2 * margin;
    const usableHeight = pageHeight - 2 * margin;

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;

    const lines = text.split('\n');

    for (const line of lines) {
      const words = line.split(' ');
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word;
        const textWidth = font.widthOfTextAtSize(testLine, fontSize);

        if (textWidth > usableWidth && currentLine) {
          // Draw current line
          page.drawText(currentLine, {
            x: margin,
            y,
            size: fontSize,
            font,
            color: rgb(0, 0, 0),
          });
          y -= lineHeight;
          currentLine = word;

          if (y < margin) {
            page = pdfDoc.addPage([pageWidth, pageHeight]);
            y = pageHeight - margin;
          }
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        page.drawText(currentLine, {
          x: margin,
          y,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        });
        y -= lineHeight;

        if (y < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }
      }
      // Add extra spacing for empty lines
      y -= lineHeight * 0.3;
      if (y < margin) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
    }

    return pdfDoc.save();
  }, []);

  const handleConvert = useCallback(async () => {
    if (files.length === 0) {
      setErrors(['Please add at least one file to convert']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      const newPdfBlobs = new Map<string, Blob>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round((i / files.length) * 100));

        const pdfBytes = await generatePdfFromText(file.textContent);
        const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
        newPdfBlobs.set(file.id, blob);
      }

      setPdfBlobs(newPdfBlobs);
      setProgress(100);
    } catch (error) {
      setErrors(['Conversion failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [files, generatePdfFromText]);

  const handleDownload = useCallback((fileId: string) => {
    const blob = pdfBlobs.get(fileId);
    if (!blob) return;
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.(docx?|txt)$/i, '.pdf');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [pdfBlobs, files]);

  const handleDownloadAll = useCallback(async () => {
    if (pdfBlobs.size === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    pdfBlobs.forEach((blob, fileId) => {
      const file = files.find(f => f.id === fileId);
      if (file) {
        zip.file(file.name.replace(/\.(docx?|txt)$/i, '.pdf'), blob);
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
  }, [pdfBlobs, files]);

  const totalFiles = files.length;

  const metrics: MetricItem[] = [
    { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Total Size', value: formatFileSize(files.reduce((sum, f) => sum + f.size, 0)), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: pdfBlobs.size > 0 ? 'Converted' : 'Pending', value: pdfBlobs.size > 0 ? '✓' : '—', icon: pdfBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: WordFileInfo, index: number) => {
    const hasPdfBlob = pdfBlobs.has(file.id);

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
            <p className="text-xs text-foreground-muted">{formatFileSize(file.size)}</p>
          </div>
          <Badge variant="outline" size="sm">
            {file.name.endsWith('.txt') ? 'Text' : 'Word Document'}
          </Badge>
          {hasPdfBlob && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDownload(file.id)}
              className="text-green-600 hover:text-green-700"
              aria-label="Download PDF"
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
    );
  };

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'PDF & Documents', href: `/${locale}/tools/pdf` },
    { label: wordToPdfT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={wordToPdfT.title}
      subtitle={wordToPdfT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => document.getElementById('word-upload')?.click()} disabled={isProcessing}>
                <FilePlus className="h-4 w-4 mr-2" />
                Add Files
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0 || isProcessing}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
            <input
              type="file"
              accept=".docx,.doc,.txt"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="word-upload"
              disabled={isProcessing}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Conversion Settings" description="">
            <div className="space-y-3">
              <p className="text-sm text-foreground-muted">
                Each Word/text file becomes a separate PDF with standard formatting.
              </p>
              <div className="text-sm text-foreground-muted">
                {files.length} file(s) queued
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Source Files"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".docx,.doc,.txt"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="word-upload-main"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('word-upload-main')?.click()} disabled={isProcessing}>
              <FilePlus className="h-3 w-3 mr-1" />
              Add Files
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Drag and drop Word or text files</p>
            <p className="text-sm mt-1">Supports .docx, .doc, .txt • Files processed locally</p>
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
          <span>{files.length} file(s) queued</span>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="Convert & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: pdfBlobs.size > 0 ? 'Ready' : files.length > 0 ? 'Ready to convert' : 'Add files', icon: pdfBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : files.length > 0 ? <FileType className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Files', value: files.length, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: pdfBlobs.size > 0 ? 'Converted' : '—', value: pdfBlobs.size, icon: <Download className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <FileType className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Add Word/text files to enable conversion</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label="Converting to PDF..."
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : pdfBlobs.size > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success-50 border border-success-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-success-500" />
                <div>
                  <p className="font-medium text-success-800">Conversion Complete</p>
                  <p className="text-sm text-success-700">{pdfBlobs.size} document(s) converted</p>
                </div>
              </div>
              <Button onClick={handleDownloadAll}>
                <Download className="h-4 w-4 mr-1" />
                Download All as ZIP
              </Button>
            </div>
            <Button variant="outline" onClick={() => setPdfBlobs(new Map())}>
              Convert Different Files
            </Button>
          </div>
        ) : files.length > 0 ? (
          <Button size="lg" className="w-full" onClick={handleConvert} disabled={files.length === 0 || isProcessing}>
            <FileType className="h-5 w-5 mr-2" />
            Convert {files.length} File(s) to PDF
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-border pt-8">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
          <ul className="space-y-3">
            {wordToPdfT.features.map((feature, index) => (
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
            {wordToPdfT.useCases.map((useCase, index) => (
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
            {wordToPdfT.faq.map((faq, index) => (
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