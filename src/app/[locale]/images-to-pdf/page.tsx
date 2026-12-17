'use client';

import { useState, useCallback } from 'react';
import { Download, FileImage, Loader2, CheckCircle, AlertCircle, X, GripVertical, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useTranslations } from 'next-intl';

interface ImageFile {
  file: File;
  preview: string;
  id: number;
}

export default function ImagesToPdfPage() {
  const t = useTranslations('imagesToPdf');
  const common = useTranslations('common');

  const [images, setImages] = useState<ImageFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'legal' | 'custom'>('a4');
  const [customWidth, setCustomWidth] = useState(210);
  const [customHeight, setCustomHeight] = useState(297);
  const [margin, setMargin] = useState(10);
  const [autoRotate, setAutoRotate] = useState(true);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfName, setPdfName] = useState('combined.pdf');
  const [error, setError] = useState<string | null>(null);

  const pageSizes = {
    a4: { width: 210, height: 297, label: 'A4 (210×297mm)' },
    letter: { width: 216, height: 279, label: 'Letter (8.5×11in)' },
    legal: { width: 216, height: 356, label: 'Legal (8.5×14in)' },
  };

  const handleFilesChange = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles).filter(f => f.type.startsWith('image/'));
    const newImages = fileArray.map((file, i) => ({
      file,
      preview: URL.createObjectURL(file),
      id: Date.now() + i,
    }));
    setImages(prev => [...prev, ...newImages]);
    setError(null);
  }, []);

  const removeImage = useCallback((id: number) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.preview);
      return prev.filter(i => i.id !== id);
    });
  }, []);

  const moveImage = useCallback((id: number, direction: 'up' | 'down') => {
    setImages(prev => {
      const index = prev.findIndex(i => i.id === id);
      if (index === -1) return prev;
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      const newImages = [...prev];
      [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
      return newImages;
    });
  }, []);

  const clearAll = useCallback(() => {
    images.forEach(img => URL.revokeObjectURL(img.preview));
    setImages([]);
    if (pdfBlob) URL.revokeObjectURL(URL.createObjectURL(pdfBlob));
    setPdfBlob(null);
    setError(null);
  }, [images, pdfBlob]);

  const generatePdf = async () => {
    if (images.length === 0 || isGenerating) return;

    const { PDFDocument } = await import('pdf-lib');
    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const pageWidth = pageSize === 'custom' ? customWidth : pageSizes[pageSize].width;
      const pageHeight = pageSize === 'custom' ? customHeight : pageSizes[pageSize].height;
      const marginPts = margin * 2.83465;

      for (let i = 0; i < images.length; i++) {
        setProgress(Math.round((i / images.length) * 100));

        const img = images[i];
        const arrayBuffer = await img.file.arrayBuffer();

        let pdfImage;
        if (img.file.type === 'image/png') {
          pdfImage = await pdfDoc.embedPng(arrayBuffer);
        } else if (img.file.type === 'image/jpeg' || img.file.type === 'image/jpg') {
          pdfImage = await pdfDoc.embedJpg(arrayBuffer);
        } else if (img.file.type === 'image/webp') {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          const imageBitmap = await createImageBitmap(img.file);
          canvas.width = imageBitmap.width;
          canvas.height = imageBitmap.height;
          ctx.drawImage(imageBitmap, 0, 0);
          const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!), 'image/png'));
          const pngBuffer = await blob.arrayBuffer();
          pdfImage = await pdfDoc.embedPng(pngBuffer);
        } else {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          const imageBitmap = await createImageBitmap(img.file);
          canvas.width = imageBitmap.width;
          canvas.height = imageBitmap.height;
          ctx.drawImage(imageBitmap, 0, 0);
          const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!), 'image/png'));
          const pngBuffer = await blob.arrayBuffer();
          pdfImage = await pdfDoc.embedPng(pngBuffer);
        }

        const page = pdfDoc.addPage([pageWidth * 2.83465, pageHeight * 2.83465]);

        const maxWidth = pageWidth * 2.83465 - marginPts * 2;
        const maxHeight = pageHeight * 2.83465 - marginPts * 2;

        let { width, height } = pdfImage.scale(1);

        if (autoRotate && width > height && maxWidth < maxHeight) {
          const rotated = pdfImage.scale(1);
          if (rotated.width <= maxWidth && rotated.height <= maxHeight) {
            width = rotated.height;
            height = rotated.width;
          }
        }

        const scale = Math.min(maxWidth / width, maxHeight / height);
        const finalWidth = width * scale;
        const finalHeight = height * scale;

        const x = (pageWidth * 2.83465 - finalWidth) / 2;
        const y = (pageHeight * 2.83465 - finalHeight) / 2;

        page.drawImage(pdfImage, {
          x,
          y,
          width: finalWidth,
          height: finalHeight,
        });
      }

      const pdfBytes = await pdfDoc.save();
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
    t('features.5'),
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
            {images.length === 0 ? (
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
                  accept="image/*"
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
                    {images.length} {images.length === 1 ? t('imageSelected') : t('imagesSelected')}
                  </h3>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    {common('clearAll')}
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 max-h-64 overflow-y-auto">
                  {images.map((img, index) => (
                    <div key={img.id} className="relative group bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
                      <img
                        src={img.preview}
                        alt={img.file.name}
                        className="w-full h-32 object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => moveImage(img.id, 'up')}
                            disabled={index === 0}
                            className="p-2 bg-slate-900/80 rounded text-slate-300 hover:text-white disabled:opacity-50"
                            aria-label={t('moveUp')}
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => moveImage(img.id, 'down')}
                            disabled={index === images.length - 1}
                            className="p-2 bg-slate-900/80 rounded text-slate-300 hover:text-white disabled:opacity-50"
                            aria-label={t('moveDown')}
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => removeImage(img.id)}
                            className="p-2 bg-slate-900/80 rounded text-slate-300 hover:text-white"
                            aria-label={common('remove')}
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-medium text-slate-200 truncate">{img.file.name}</p>
                        <p className="text-xs text-slate-500">{formatSize(img.file.size)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {images.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">{t('pageSize')}</label>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="a4">{pageSizes.a4.label}</option>
                      <option value="letter">{pageSizes.letter.label}</option>
                      <option value="legal">{pageSizes.legal.label}</option>
                      <option value="custom">{t('customSize')}</option>
                    </select>
                  </div>
                  {pageSize === 'custom' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">{t('widthMm')}</label>
                        <input
                          type="number"
                          value={customWidth}
                          onChange={(e) => setCustomWidth(Number(e.target.value))}
                          min="10"
                          max="1000"
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">{t('heightMm')}</label>
                        <input
                          type="number"
                          value={customHeight}
                          onChange={(e) => setCustomHeight(Number(e.target.value))}
                          min="10"
                          max="1000"
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </>
                  )}
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-medium text-slate-300 mb-2">{t('marginMm')}</label>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={margin}
                      onChange={(e) => setMargin(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none accent-indigo-600"
                    />
                    <p className="text-xs text-slate-500 mt-1">{margin}mm</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-1 flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer w-full">
                      <input
                        type="checkbox"
                        checked={autoRotate}
                        onChange={(e) => setAutoRotate(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                      />
                      <span className="text-sm text-slate-300">{t('autoRotate')}</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-medium text-slate-300 mb-2">{t('outputName')}</label>
                    <input
                      type="text"
                      value={pdfName}
                      onChange={(e) => setPdfName(e.target.value || 'combined.pdf')}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-indigo-500 focus:outline-none"
                      placeholder="combined.pdf"
                    />
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={generatePdf}
                  disabled={isGenerating}
                  loading={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('generating')}
                    </>
                  ) : (
                    t('generatePdf')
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
              <FileImage className="w-20 h-20 mx-auto text-red-500 mb-4" />
              <p className="text-slate-300 mb-2">{pdfName}</p>
              <p className="text-slate-500">{t('imagesCombined', { count: images.length })}</p>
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