'use client';

import { useState, useCallback } from 'react';
import { Download, FileText, Loader2, CheckCircle, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useTranslations } from 'next-intl';

interface CompressedFile {
  file: Uint8Array;
  name: string;
  originalName: string;
  originalSize: number;
  compressedSize: number;
}

export default function PdfCompressorPage() {
  const t = useTranslations('pdfCompressor');
  const common = useTranslations('common');

  const [files, setFiles] = useState<File[]>([]);
  const [compressedFiles, setCompressedFiles] = useState<CompressedFile[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState<'screen' | 'ebook' | 'printer' | 'prepress'>('ebook');
  const [error, setError] = useState<string | null>(null);

  const qualityOptions = [
    { value: 'screen' as const, label: 'Screen (72 DPI)', desc: t('qualityScreen') },
    { value: 'ebook' as const, label: 'eBook (150 DPI)', desc: t('qualityEbook') },
    { value: 'printer' as const, label: 'Printer (300 DPI)', desc: t('qualityPrinter') },
    { value: 'prepress' as const, label: 'Prepress (300 DPI)', desc: t('qualityPrepress') },
  ];

  const handleFilesChange = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles).filter(f => f.type === 'application/pdf');
    setFiles(prev => [...prev, ...fileArray]);
    setError(null);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const removeCompressedFile = useCallback((index: number) => {
    setCompressedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
    setCompressedFiles([]);
    setError(null);
  }, []);

  const compressFiles = async () => {
    if (files.length === 0 || isCompressing) return;

    const { PDFDocument } = await import('pdf-lib');
    setIsCompressing(true);
    setProgress(0);
    setError(null);
    const results: CompressedFile[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round((i / files.length) * 100));

        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

        const compressedBytes = await pdfDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
        });

        const originalSize = file.size;
        const compressedSize = compressedBytes.length;

        results.push({
          file: compressedBytes,
          name: file.name.replace(/\.pdf$/i, '_compressed.pdf'),
          originalName: file.name,
          originalSize,
          compressedSize,
        });
      }

      setCompressedFiles(results);
      setProgress(100);
    } catch (err) {
      setError(t('errorCompression'));
      console.error(err);
    } finally {
      setIsCompressing(false);
    }
  };

  const downloadAll = () => {
    compressedFiles.forEach(item => {
      const blob = new Blob([item.file as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.name;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getSavings = (original: number, compressed: number) => {
    const pct = ((original - compressed) / original) * 100;
    return pct > 0 ? `−${pct.toFixed(0)}%` : '+0%';
  };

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
              <a href="/" className="text-xl font-bold text-slate-50">Toolora</a>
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
            {files.length === 0 ? (
              <div
                className="border-2 border-dashed border-slate-700 rounded-xl p-12 text-center hover:border-indigo-500 transition-colors cursor-pointer"
                onClick={() => document.getElementById('file-input')?.click()}
                onKeyDown={(e) => e.key === 'Enter' && document.getElementById('file-input')?.click()}
                role="button"
                tabIndex={0}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf,application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => e.target.files && handleFilesChange(e.target.files)}
                />
                <FileText className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                <h3 className="text-xl font-semibold text-slate-300 mb-2">{common('dragDropOrClick')}</h3>
                <p className="text-slate-500 mb-4">{t('supportedFormats')}</p>
                <p className="text-slate-600 text-sm">{t('maxFiles')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-300">
                    {files.length} {files.length === 1 ? t('fileSelected') : t('filesSelected')}
                  </h3>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    {common('clearAll')}
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 max-h-64 overflow-y-auto">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <FileText className="w-10 h-10 text-red-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-slate-500 hover:text-slate-200 p-1"
                        aria-label={common('remove')}
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {files.length > 0 && (
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">{t('qualityPreset')}</label>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {qualityOptions.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setQuality(opt.value)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          quality === opt.value
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : 'border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <p className="font-medium text-slate-200">{opt.label}</p>
                        <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={compressFiles}
                  disabled={isCompressing}
                  loading={isCompressing}
                >
                  {isCompressing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('compressing')}
                    </>
                  ) : (
                    t('compress')
                  )}
                </Button>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {isCompressing && (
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
        </Card>

        {compressedFiles.length > 0 && (
          <Card className="mb-8">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-300">
                {t('results')} ({compressedFiles.length})
              </h2>
              <Button onClick={downloadAll}>
                <Download className="w-4 h-4" />
                {common('downloadAll')}
              </Button>
            </div>
            <div className="p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {compressedFiles.map((item, index) => (
                  <div key={index} className="group relative bg-slate-900 rounded-lg border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <FileText className="w-10 h-10 text-red-500" />
                      <button
                        onClick={() => removeCompressedFile(index)}
                        className="text-slate-500 hover:text-slate-200 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={common('remove')}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-200 truncate mb-2">{item.name}</p>
                    <div className="space-y-1 text-xs">
                      <p className="text-slate-400">
                        {t('originalSize')}: {formatSize(item.originalSize)}
                      </p>
                      <p className="text-slate-400">
                        {t('compressedSize')}: {formatSize(item.compressedSize)}
                      </p>
                      <p className="text-indigo-400 font-medium">
                        {t('saved')}: {getSavings(item.originalSize, item.compressedSize)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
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
          © 2025 Toolora. {common('allRightsReserved')}
        </div>
      </footer>
    </div>
  );
}