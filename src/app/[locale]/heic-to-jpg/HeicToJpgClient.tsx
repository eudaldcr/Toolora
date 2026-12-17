'use client';

import { useState, useCallback } from 'react';
import { Download, FileImage, Loader2, CheckCircle, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useTranslations } from 'next-intl';

interface ConvertedFile {
  file: Blob;
  name: string;
  originalName: string;
  preview: string;
}

export default function HeicToJpgClient() {
  const t = useTranslations('heicToJpg');
  const common = useTranslations('common');

  const [files, setFiles] = useState<File[]>([]);
  const [convertedFiles, setConvertedFiles] = useState<ConvertedFile[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputFormat, setOutputFormat] = useState<'jpg' | 'png'>('jpg');
  const [quality, setQuality] = useState(0.9);
  const [error, setError] = useState<string | null>(null);

  const handleFilesChange = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles).filter(f =>
      f.type === 'image/heic' || f.type === 'image/heif' ||
      f.name.toLowerCase().endsWith('.heic') || f.name.toLowerCase().endsWith('.heif')
    );
    setFiles(prev => [...prev, ...fileArray]);
    setError(null);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const removeConvertedFile = useCallback((index: number) => {
    setConvertedFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
    convertedFiles.forEach(f => URL.revokeObjectURL(f.preview));
    setConvertedFiles([]);
    setError(null);
  }, [convertedFiles]);

  const convertFiles = async () => {
    if (files.length === 0 || isConverting) return;

    const { default: heic2any } = await import('heic2any');
    setIsConverting(true);
    setProgress(0);
    setError(null);
    const results: ConvertedFile[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round((i / files.length) * 100));

        const blob = await heic2any({
          blob: file,
          toType: outputFormat === 'jpg' ? 'image/jpeg' : 'image/png',
          quality,
        }) as Blob;

        const preview = URL.createObjectURL(blob);
        const originalName = file.name.replace(/\.(heic|heif)$/i, '');
        const name = `${originalName}.${outputFormat}`;

        results.push({ file: blob, name, originalName, preview });
      }

      setConvertedFiles(results);
      setProgress(100);
    } catch (err) {
      setError(t('errorConversion'));
      console.error(err);
    } finally {
      setIsConverting(false);
    }
  };

  const downloadAll = async () => {
    if (convertedFiles.length === 1) {
      const a = document.createElement('a');
      a.href = convertedFiles[0].preview;
      a.download = convertedFiles[0].name;
      a.click();
    } else {
      convertedFiles.forEach(f => {
        const a = document.createElement('a');
        a.href = f.preview;
        a.download = f.name;
        a.click();
      });
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
    { question: t('faq.2.question'), answer: t('faq.2.answer') },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <a href="/" className="text-xl font-bold text-slate-50">ZeroUp</a>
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
                  accept=".heic,.heif,image/heic,image/heif"
                  multiple
                  className="hidden"
                  onChange={(e) => e.target.files && handleFilesChange(e.target.files)}
                />
                <FileImage className="w-16 h-16 mx-auto text-slate-600 mb-4" />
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
                      <FileImage className="w-10 h-10 text-indigo-500 flex-shrink-0" />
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
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">{t('outputFormat')}</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setOutputFormat('jpg')}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                          outputFormat === 'jpg'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        JPG
                      </button>
                      <button
                        onClick={() => setOutputFormat('png')}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                          outputFormat === 'png'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        PNG
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('quality')}: {Math.round(quality * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none accent-indigo-600"
                    />
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={convertFiles}
                  disabled={isConverting}
                  loading={isConverting}
                >
                  {isConverting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('converting')}
                    </>
                  ) : (
                    t('convert')
                  )}
                </Button>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-300">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {isConverting && (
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

        {convertedFiles.length > 0 && (
          <Card className="mb-8">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-300">
                {t('results')} ({convertedFiles.length})
              </h2>
              <Button onClick={downloadAll}>
                <Download className="w-4 h-4" />
                {common('downloadAll')}
              </Button>
            </div>
            <div className="p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {convertedFiles.map((item, index) => (
                  <div key={index} className="group relative bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
                    <div className="aspect-square relative bg-slate-800">
                      <img
                        src={item.preview}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeConvertedFile(index)}
                        className="absolute top-2 right-2 p-1 bg-slate-900/80 rounded-full text-slate-400 hover:text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={common('remove')}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium text-slate-200 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatSize(item.file.size)}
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
          © 2025 ZeroUp. {common('allRightsReserved')}
        </div>
      </footer>
    </div>
  );
}