'use client';

import { useState, useCallback } from 'react';
import { Download, FileText, Loader2, CheckCircle, AlertCircle, X, GripVertical, RotateCw, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useTranslations } from 'next-intl';

interface PDFPage {
  pageNumber: number;
  preview: string;
  rotation: 0 | 90 | 180 | 270;
  markedForDeletion: boolean;
}

interface PdfOrganizerClientProps {
  locale: string;
}

export default function PdfOrganizerClient({ locale }: PdfOrganizerClientProps) {
  const t = useTranslations('pdfOrganizer');
  const common = useTranslations('common');

  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PDFPage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfName, setPdfName] = useState('organized.pdf');
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const loadPdf = async (pdfFile: File) => {
    setFile(pdfFile);
    setPdfName(pdfFile.name.replace(/\.pdf$/i, '_organized.pdf'));
    setPages([]);
    setPdfBlob(null);
    setError(null);
    setIsLoading(true);
    setProgress(0);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pageCount = pdfDoc.getPageCount();

      const newPages: PDFPage[] = [];

      for (let i = 0; i < pageCount; i++) {
        setProgress(Math.round((i / pageCount) * 50));

        newPages.push({
          pageNumber: i + 1,
          preview: '',
          rotation: 0,
          markedForDeletion: false,
        });
      }

      setPages(newPages);
      setProgress(100);
    } catch (err) {
      setError(t('errorLoading'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilesChange = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles).filter(f => f.type === 'application/pdf');
    if (fileArray.length > 0) {
      loadPdf(fileArray[0]);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      handleFilesChange(e.dataTransfer.files);
    }
  }, [handleFilesChange]);

  const rotatePage = useCallback((index: number) => {
    setPages(prev => {
      const newPages = [...prev];
      const page = newPages[index];
      const rotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
      const currentIndex = rotations.indexOf(page.rotation);
      page.rotation = rotations[(currentIndex + 1) % 4];
      return newPages;
    });
  }, []);

  const toggleDelete = useCallback((index: number) => {
    setPages(prev => {
      const newPages = [...prev];
      newPages[index].markedForDeletion = !newPages[index].markedForDeletion;
      return newPages;
    });
  }, []);

  const movePage = useCallback((index: number, direction: 'up' | 'down') => {
    setPages(prev => {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      const newPages = [...prev];
      [newPages[index], newPages[newIndex]] = [newPages[newIndex], newPages[index]];
      return newPages;
    });
  }, []);

  const clearAll = useCallback(() => {
    setFile(null);
    setPages([]);
    if (pdfBlob) URL.revokeObjectURL(URL.createObjectURL(pdfBlob));
    setPdfBlob(null);
    setError(null);
  }, [pdfBlob]);

  const generatePdf = async () => {
    if (!file || pages.length === 0 || isGenerating) return;

    const { PDFDocument, degrees } = await import('pdf-lib');
    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

      const newPageIndices: number[] = [];
      const pageRotations: Map<number, number> = new Map();

      pages.forEach((page, index) => {
        if (!page.markedForDeletion) {
          newPageIndices.push(page.pageNumber - 1);
          if (page.rotation !== 0) {
            pageRotations.set(newPageIndices.length - 1, page.rotation);
          }
        }
      });

      if (newPageIndices.length === 0) {
        setError(t('errorNoPages'));
        setIsGenerating(false);
        return;
      }

      const newPdfDoc = await PDFDocument.create();

      for (let i = 0; i < newPageIndices.length; i++) {
        setProgress(50 + Math.round((i / newPageIndices.length) * 50));

        const srcPageIndex = newPageIndices[i];
        const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [srcPageIndex]);

        const rotation = pageRotations.get(i);
        if (rotation) {
          copiedPage.setRotation(degrees(rotation));
        }

        newPdfDoc.addPage(copiedPage);
      }

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      setPdfBlob(blob);
      setProgress(100);
    } catch (err) {
      setError(t('errorGeneration'));
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPdf = () => {
    if (pdfBlob) {
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfName;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const activePages = pages.filter(p => !p.markedForDeletion).length;

  const features = [
    t('features.0'),
    t('features.1'),
    t('features.2'),
    t('features.3'),
    t('features.4'),
  ];

  const faq = [
    { question: t('faq.0.question'), answer: t('faq.0.answer') },
    { question: t('faq.1.question'), answer: t('faq.1.answer') },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <a href={`/${locale}`} className="text-xl font-bold text-slate-50">ZeroUp</a>
              <span className="hidden sm:block text-slate-600">/</span>
              <span className="hidden sm:block text-slate-400">{t('title')}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-50 mb-3">{t('title')}</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">{t('subtitle')}</p>
        </section>

        <Card className="mb-8">
          <div className="p-8">
            {file === null ? (
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${
                  dragOver ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-700 hover:border-indigo-500'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input')?.click()}
                onKeyDown={(e) => e.key === 'Enter' && document.getElementById('file-input')?.click()}
                role="button"
                tabIndex={0}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])}
                />
                <FileText className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                <h3 className="text-xl font-semibold text-slate-300 mb-2">{common('dragDropOrClick')}</h3>
                <p className="text-slate-500 mb-4">{t('supportedFormats')}</p>
                <p className="text-slate-600 text-sm">{t('singleFile')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-300">{file.name}</h3>
                    <p className="text-sm text-slate-500">
                      {pages.length} {t('pagesTotal')}, {activePages} {t('pagesActive')}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    {common('clearAll')}
                  </Button>
                </div>

                {isLoading && (
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                {pages.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-h-96 overflow-y-auto">
                    {pages.map((page, index) => (
                      <div
                        key={index}
                        className={`relative group bg-slate-900 rounded-lg border ${
                          page.markedForDeletion ? 'border-red-800 opacity-50' : 'border-slate-800'
                        } overflow-hidden`}
                      >
                        <div className="aspect-[3/4] relative bg-slate-800 flex items-center justify-center">
                          {page.preview ? (
                            <img src={page.preview} alt="" className="w-full h-full object-contain p-2" />
                          ) : (
                            <div className="text-center text-slate-600">
                              <FileText className="w-12 h-12 mx-auto mb-2" />
                              <p className="text-sm">{t('page')} {page.pageNumber}</p>
                              {page.rotation !== 0 && (
                                <span className="text-xs text-indigo-400">
                                  {t('rotated')} {page.rotation}°
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="p-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-200">
                              {t('page')} {page.pageNumber}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => rotatePage(index)}
                                disabled={page.markedForDeletion}
                                className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50"
                                aria-label={t('rotate')}
                              >
                                <RotateCw className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => toggleDelete(index)}
                                className={`p-1.5 rounded ${
                                  page.markedForDeletion
                                    ? 'bg-red-900/30 text-red-400'
                                    : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
                                }`}
                                aria-label={page.markedForDeletion ? t('restore') : t('delete')}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => movePage(index, 'up')}
                              disabled={index === 0 || page.markedForDeletion}
                              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50"
                              aria-label={t('moveUp')}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => movePage(index, 'down')}
                              disabled={index === pages.length - 1 || page.markedForDeletion}
                              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50"
                              aria-label={t('moveDown')}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {pages.length > 0 && (
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <label className="block text-sm font-medium text-slate-300 mb-0 flex-1">
                        {t('outputName')}
                      </label>
                      <input
                        type="text"
                        value={pdfName}
                        onChange={(e) => setPdfName(e.target.value || 'organized.pdf')}
                        className="w-full max-w-md px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-indigo-500 focus:outline-none"
                        placeholder="organized.pdf"
                      />
                    </div>

                    <Button
                      size="lg"
                      className="w-full"
                      onClick={generatePdf}
                      disabled={isGenerating || activePages === 0}
                      loading={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          {t('organizing')}
                        </>
                      ) : (
                        t('organizePdf')
                      )}
                    </Button>

                    {error && (
                      <div className="flex items-center gap-2 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {isGenerating && (
                      <div className="w-full bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {pdfBlob && (
          <Card className="mb-8">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-300">{t('result')}</h2>
              <Button onClick={downloadPdf}>
                <Download className="w-4 h-4" />
                {common('download')}
              </Button>
            </div>
            <div className="p-6 text-center">
              <FileText className="w-20 h-20 mx-auto text-red-500 mb-4" />
              <p className="text-slate-300 mb-2">{pdfName}</p>
              <p className="text-slate-500">
                {t('pagesInResult', { count: activePages })}
              </p>
            </div>
          </Card>
        )}

        <section className="mb-12">
          <h2 className="text-xl font-semibold text-slate-300 mb-6 text-center">{common('features')}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature, i) => (
              <Card key={i} className="p-6">
                <CheckCircle className="w-6 h-6 text-indigo-500 mb-3" />
                <p className="text-slate-300">{feature}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-300 mb-6 text-center">{common('faq')}</h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {faq.map((item, i) => (
              <Card key={i} className="p-6">
                <h3 className="font-medium text-slate-200 mb-2">{item.question}</h3>
                <p className="text-slate-400">{item.answer}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950/80 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          © 2025 ZeroUp. {common('allRightsReserved')}
        </div>
      </footer>
    </div>
  );
}