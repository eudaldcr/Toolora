'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X, QrCode, Image as ImageIcon, Share2, Smartphone } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface QRCodeGeneratorTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface QRCodeData {
  type: 'url' | 'text' | 'email' | 'phone' | 'sms' | 'wifi' | 'vcard' | 'location' | 'event';
  content: string;
  label: string;
}

const QR_TYPES: QRCodeData[] = [
  { type: 'url', content: '', label: 'Website URL' },
  { type: 'text', content: '', label: 'Plain Text' },
  { type: 'email', content: '', label: 'Email Address' },
  { type: 'phone', content: '', label: 'Phone Number' },
  { type: 'sms', content: '', label: 'SMS Message' },
  { type: 'wifi', content: '', label: 'WiFi Network' },
  { type: 'vcard', content: '', label: 'Contact (vCard)' },
  { type: 'location', content: '', label: 'Location' },
  { type: 'event', content: '', label: 'Calendar Event' },
];

export default function QRCodeGeneratorPage() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('qrCodeGenerator');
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

  const [selectedType, setSelectedType] = useState('url');
  const [inputValue, setInputValue] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [size, setSize] = useState(256);
  const [margin, setMargin] = useState(4);
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [foregroundColor, setForegroundColor] = useState('#000000');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Build translation object - next-intl v4: call t() for each key
  const qrCodeGeneratorT: QRCodeGeneratorTranslations = {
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
      t('useCases.4'),
    ],
    faq: [
      { question: t('faq.0.question'), answer: t('faq.0.answer') },
      { question: t('faq.1.question'), answer: t('faq.1.answer') },
      { question: t('faq.2.question'), answer: t('faq.2.answer') },
    ],
  };

  const generateQRCode = useCallback(async () => {
    if (!inputValue.trim()) {
      setErrors(['Please enter content for the QR code']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      // Dynamic import QRCode library
      const QRCode = (await import('qrcode')).default;

      setProgress(30);

      const options: Record<string, unknown> = {
        width: size,
        margin,
        color: {
          dark: foregroundColor,
          light: backgroundColor,
        },
        errorCorrectionLevel: errorCorrection,
      };

      setProgress(60);

      let dataUrl: string;

      if (logoFile) {
        // Generate QR code first, then overlay logo
        const qrDataUrl = await QRCode.toDataURL(inputValue, options);
        setProgress(80);

        // Draw QR code on canvas, then overlay logo
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          const qrImg = new Image();
          qrImg.src = qrDataUrl;
          await new Promise(resolve => { qrImg.onload = resolve; });

          ctx.drawImage(qrImg, 0, 0, size, size);

          // Draw logo in center
          const logoImg = new Image();
          const logoUrl = URL.createObjectURL(logoFile);
          logoImg.src = logoUrl;
          await new Promise(resolve => { logoImg.onload = resolve; });

          const logoSize = size * 0.2;
          const logoX = (size - logoSize) / 2;
          const logoY = (size - logoSize) / 2;

          // White background for logo
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8);
          ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);

          dataUrl = canvas.toDataURL('image/png');
          URL.revokeObjectURL(logoUrl);
        } else {
          dataUrl = qrDataUrl;
        }
      } else {
        dataUrl = await QRCode.toDataURL(inputValue, options);
      }

      setProgress(100);
      setQrCodeDataUrl(dataUrl);
    } catch (error) {
      setErrors(['Generation failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
      setQrCodeDataUrl(null);
    } finally {
      setIsProcessing(false);
    }
  }, [inputValue, size, margin, errorCorrection, foregroundColor, backgroundColor, logoFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    setErrors([]);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        setLogoFile(file);
      } else {
        setErrors(['Please select an image file']);
      }
    }
  }, []);

  const handleClear = useCallback(() => {
    setInputValue('');
    setQrCodeDataUrl(null);
    setLogoFile(null);
    setErrors([]);
  }, []);

  const handleDownload = useCallback(() => {
    if (!qrCodeDataUrl) return;
    const a = document.createElement('a');
    a.href = qrCodeDataUrl;
    a.download = `qrcode-${selectedType}-${new Date().toISOString().split('T')[0]}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [qrCodeDataUrl, selectedType]);

  const handleCopy = useCallback(async () => {
    if (!qrCodeDataUrl || !canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        }
      });
    } catch {
      setErrors(['Failed to copy to clipboard']);
    }
  }, [qrCodeDataUrl]);

  const handleShare = useCallback(async () => {
    if (!qrCodeDataUrl) return;
    try {
      const response = await fetch(qrCodeDataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'qrcode.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'QR Code' });
      } else {
        handleCopy();
      }
    } catch {
      handleCopy();
    }
  }, [qrCodeDataUrl, handleCopy]);

  const getPlaceholder = useCallback(() => {
    const type = QR_TYPES.find(t => t.type === selectedType);
    switch (selectedType) {
      case 'url': return 'https://example.com';
      case 'email': return 'mailto:user@example.com?subject=Hello&body=Message';
      case 'phone': return 'tel:+1234567890';
      case 'sms': return 'sms:+1234567890?body=Hello';
      case 'wifi': return 'WIFI:T:WPA;S:MyNetwork;P:password;;';
      case 'vcard': return 'BEGIN:VCARD\nVERSION:3.0\nFN:John Doe\nTEL:+1234567890\nEMAIL:john@example.com\nEND:VCARD';
      case 'location': return 'geo:37.7749,-122.4194';
      case 'event': return 'BEGIN:VEVENT\nSUMMARY:Meeting\nDTSTART:20240101T100000Z\nDTEND:20240101T110000Z\nLOCATION:Office\nEND:VEVENT';
      default: return '';
    }
  }, [selectedType]);

  const metrics: MetricItem[] = [
    { label: 'Type', value: QR_TYPES.find(t => t.type === selectedType)?.label || 'URL', icon: <QrCode className="h-5 w-5 text-indigo-500" /> },
    { label: 'Size', value: `${size}×${size}px`, icon: <ImageIcon className="h-5 w-5 text-blue-500" /> },
    { label: 'Error Correction', value: errorCorrection, icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
    { label: 'Status', value: qrCodeDataUrl ? 'Generated' : 'Ready', icon: qrCodeDataUrl ? <CheckCircle className="h-5 w-5 text-green-500" /> : <QrCode className="h-5 w-5 text-gray-400" /> },
  ];

  const currentType = QR_TYPES.find(t => t.type === selectedType);

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'Image Tools', href: '/tools/image' },
    { label: qrCodeGeneratorT.title, current: true },
  ];

  // Auto-generate on input change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue.trim()) generateQRCode();
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue, selectedType, size, margin, errorCorrection, foregroundColor, backgroundColor, logoFile, generateQRCode]);

  return (
    <WorkspaceLayout
      title={qrCodeGeneratorT.title}
      subtitle={qrCodeGeneratorT.subtitle}
      breadcrumbs={breadcrumbs}
      locale={locale}
      showPrivacyNotice={true}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="QR Code Type" description="">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {QR_TYPES.map(type => (
                <label
                  key={type.type}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border-2 ${
                    selectedType === type.type
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-transparent hover:border-gray-200'
                  }`}
                  onClick={() => setSelectedType(type.type)}
                >
                  <input
                    type="radio"
                    name="qr-type"
                    value={type.type}
                    checked={selectedType === type.type}
                    onChange={() => setSelectedType(type.type)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  <QrCode className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">{type.label}</span>
                </label>
              ))}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Customization" description="">
            <div className="space-y-4">
              <div>
                <label className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">Size</span>
                  <span className="text-gray-500">{size}×{size}px</span>
                </label>
                <input
                  type="range"
                  min="128"
                  max="1024"
                  step="64"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
              <div>
                <label className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">Margin</span>
                  <span className="text-gray-500">{margin}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Error Correction</label>
                <select
                  value={errorCorrection}
                  onChange={(e) => setErrorCorrection(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="L">L - Low (7%)</option>
                  <option value="M">M - Medium (15%)</option>
                  <option value="Q">Q - Quartile (25%)</option>
                  <option value="H">H - High (30%)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Higher = more damage tolerance, denser code</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Foreground</label>
                  <input
                    type="color"
                    value={foregroundColor}
                    onChange={(e) => setForegroundColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Background</label>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Logo Overlay" description="">
            <div className="space-y-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {logoFile && (
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-700 truncate max-w-[150px]">{logoFile.name}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setLogoFile(null)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )}
              <p className="text-xs text-gray-500">Logo will be centered with white padding. Max 20% of QR size.</p>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="QR Code Content"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {currentType?.label}
            </Badge>
          </div>
        }
        emptyState={
          <>
            <QrCode className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Enter content to generate QR code</p>
            <p className="text-sm mt-1">Select a type and start typing</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        <div className="space-y-4">
          {selectedType === 'wifi' ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">WiFi Configuration</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Network Name (SSID)"
                  value={inputValue.includes('S:') ? inputValue.match(/S:([^;]+);/)?.[1] || '' : ''}
                  onChange={(e) => {
                    const ssid = e.target.value;
                    const password = inputValue.match(/P:([^;]+);/)?.[1] || '';
                    const encryption = inputValue.match(/T:([^;]+);/)?.[1] || 'WPA';
                    setInputValue(`WIFI:T:${encryption};S:${ssid};P:${password};;`);
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={inputValue.includes('P:') ? inputValue.match(/P:([^;]+);/)?.[1] || '' : ''}
                  onChange={(e) => {
                    const password = e.target.value;
                    const ssid = inputValue.match(/S:([^;]+);/)?.[1] || '';
                    const encryption = inputValue.match(/T:([^;]+);/)?.[1] || 'WPA';
                    setInputValue(`WIFI:T:${encryption};S:${ssid};P:${password};;`);
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <select
                  value={inputValue.match(/T:([^;]+);/)?.[1] || 'WPA'}
                  onChange={(e) => {
                    const encryption = e.target.value;
                    const ssid = inputValue.match(/S:([^;]+);/)?.[1] || '';
                    const password = inputValue.match(/P:([^;]+);/)?.[1] || '';
                    setInputValue(`WIFI:T:${encryption};S:${ssid};P:${password};;`);
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No Password</option>
                </select>
              </div>
            </div>
          ) : selectedType === 'vcard' ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Contact Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" placeholder="Full Name" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="tel" placeholder="Phone" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="email" placeholder="Email" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="text" placeholder="Organization" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
              <textarea
                placeholder="Additional details..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[80px]"
              />
            </div>
          ) : selectedType === 'location' ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Location Coordinates</h4>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="any" placeholder="Latitude" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="number" step="any" placeholder="Longitude" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
            </div>
          ) : selectedType === 'event' ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Event Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" placeholder="Title" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="text" placeholder="Location" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="datetime-local" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                <input type="datetime-local" className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
              <textarea placeholder="Description" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[80px]" />
            </div>
          ) : (
            <textarea
              value={inputValue}
              onChange={handleInputChange}
              placeholder={getPlaceholder()}
              className="w-full min-h-[100px] px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
              rows={3}
            />
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleClear} disabled={!inputValue.trim() && !logoFile}>
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          </div>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="QR Code Preview"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Dimensions', value: `${size}×${size}px`, icon: <ImageIcon className="h-5 w-5 text-gray-500" /> },
          { label: 'Format', value: 'PNG', icon: <FileText className="h-5 w-5 text-blue-500" /> },
          { label: 'Error Correction', value: errorCorrection, icon: <CheckCircle className="h-5 w-5 text-green-500" /> },
          { label: qrCodeDataUrl ? 'Ready' : 'Generating...', value: qrCodeDataUrl ? '✓' : '—', icon: qrCodeDataUrl ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Loader2 className="h-5 w-5 text-gray-400 animate-spin" /> },
        ]}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleDownload} disabled={!qrCodeDataUrl || isProcessing}>
              <Download className="h-3 w-3 mr-1" />
              Download PNG
            </Button>
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!qrCodeDataUrl || isProcessing}>
              <Copy className="h-3 w-3 mr-1" />
              Copy Image
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare} disabled={!qrCodeDataUrl || isProcessing}>
              <Share2 className="h-3 w-3 mr-1" />
              Share
            </Button>
          </div>
        }
        emptyState={
          <>
            <QrCode className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>QR code will appear here</p>
            <p className="text-sm mt-1">Auto-generates as you type</p>
          </>
        }
      >
        {isProcessing && (
          <ProcessingProgress
            isProcessing={isProcessing}
            progress={progress}
            label="Generating QR code..."
            processedCount={progress}
            totalCount={100}
            onCancel={() => {}}
            commonTranslations={commonTranslations}
          />
        )}

        {qrCodeDataUrl && (
          <div className="flex justify-center items-center min-h-[200px]">
            <canvas
              ref={canvasRef}
              width={size}
              height={size}
              className="shadow-lg rounded-lg border border-gray-200 bg-white"
            ></canvas>
          </div>
        )}

        {qrCodeDataUrl && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600 mb-2">Scan with your phone camera or QR scanner app</p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Smartphone className="h-4 w-4" />
                Mobile friendly
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                Error correction: {errorCorrection}
              </span>
              <span className="flex items-center gap-1">
                <ImageIcon className="h-4 w-4" />
                {size}×{size}px PNG
              </span>
            </div>
          </div>
        )}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {qrCodeGeneratorT.features.map((feature, index) => (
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
            {qrCodeGeneratorT.useCases.map((useCase, index) => (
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
            {qrCodeGeneratorT.faq.map((faq, index) => (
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