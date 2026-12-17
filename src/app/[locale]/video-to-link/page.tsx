'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileVideo, X, Link2, Copy, Eye, Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Clock, FileText, Settings, Image, Hash, Share2, ExternalLink } from 'lucide-react';
import { formatFileSize, validateVideoFile } from '@/lib/pdf/utils';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem, CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface VideoFileInfo {
  file: File;
  name: string;
  size: number;
  duration: number;
  width: number;
  height: number;
  type: string;
  thumbnail: string | null;
  blobUrl: string;
  id: string;
}

interface VideoToLinkTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

export default function VideoToLinkPage() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('videoToLink');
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

  const videoToLinkT: VideoToLinkTranslations = {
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

  const [files, setFiles] = useState<VideoFileInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  const handleFilesChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    const newErrors: string[] = [];

    for (const file of newFiles) {
      const validationError = validateVideoFile(file);
      if (validationError) {
        newErrors.push(`${file.name}: ${validationError}`);
        continue;
      }

      if (files.some(f => f.name === file.name && f.size === file.size)) {
        newErrors.push(`${file.name}: Already added`);
        continue;
      }

      try {
        const blobUrl = URL.createObjectURL(file);
        const metadata = await getVideoMetadata(blobUrl);
        const thumbnail = await generateThumbnail(blobUrl);

        setFiles(prev => [...prev, {
          file,
          name: file.name,
          size: file.size,
          duration: metadata.duration,
          width: metadata.width,
          height: metadata.height,
          type: file.type,
          thumbnail,
          blobUrl,
          id: crypto.randomUUID()
        }]);
      } catch {
        newErrors.push(`${file.name}: Failed to load video`);
      }
    }

    if (newErrors.length > 0) {
      setErrors(prev => [...prev, ...newErrors]);
    }
    if (e.target) e.target.value = '';
  }, [files]);

  const getVideoMetadata = (blobUrl: string): Promise<{ duration: number; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = blobUrl;
      video.onloadedmetadata = () => {
        resolve({
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight
        });
        URL.revokeObjectURL(blobUrl);
      };
      video.onerror = () => reject(new Error('Failed to load video metadata'));
    });
  };

  const generateThumbnail = (blobUrl: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = blobUrl;
      video.onloadeddata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          video.currentTime = Math.min(1, video.duration * 0.1);
          video.onseeked = () => {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
        } else {
          resolve(null);
        }
      };
      video.onerror = () => resolve(null);
    });
  };

  const handleFileRemove = useCallback((id: string) => {
    const file = files.find(f => f.id === id);
    if (file) {
      URL.revokeObjectURL(file.blobUrl);
    }
    setFiles(prev => prev.filter(f => f.id !== id));
  }, [files]);

  const handleClearAll = useCallback(() => {
    files.forEach(f => URL.revokeObjectURL(f.blobUrl));
    setFiles([]);
    setErrors([]);
  }, [files]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
  }, []);

  const copyBlobUrl = useCallback((blobUrl: string, fileName: string) => {
    navigator.clipboard.writeText(blobUrl).then(() => {
      setCopiedUrl(fileName);
      setTimeout(() => setCopiedUrl(null), 2000);
    });
  }, []);

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = useCallback((file: VideoFileInfo) => {
    const url = file.blobUrl;
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  useEffect(() => {
    return () => {
      files.forEach(f => URL.revokeObjectURL(f.blobUrl));
    };
  }, [files]);

  const totalDuration = files.reduce((sum, f) => sum + f.duration, 0);
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  const metrics: MetricItem[] = [
    { label: 'Videos', value: files.length, icon: <FileVideo className="h-5 w-5 text-indigo-500" /> },
    { label: 'Total Duration', value: formatDuration(totalDuration), icon: <Clock className="h-5 w-5 text-green-500" /> },
    { label: 'Total Size', value: formatFileSize(totalSize), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: 'Links Ready', value: files.length > 0 ? '✓' : '—', icon: files.length > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: VideoFileInfo, index: number) => {
    const isCopied = copiedUrl === file.name;
    const videoRef = videoRefs.current.get(file.id);

    return (
      <div key={file.id} className="border border-border rounded-lg overflow-hidden group">
        <div className="flex items-center gap-3 p-3 bg-surface-50">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReorder(index, index - 1)}
            disabled={index === 0}
            aria-label="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReorder(index, index + 1)}
            disabled={index === files.length - 1}
            aria-label="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
          {file.thumbnail ? (
            <img src={file.thumbnail} alt="" className="h-16 w-24 object-cover rounded border border-border" />
          ) : (
            <div className="h-16 w-24 bg-surface-200 rounded border border-border flex items-center justify-center">
              <FileVideo className="h-8 w-8 text-surface-400" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{file.name}</p>
            <p className="text-xs text-foreground-muted">
              {formatFileSize(file.size)} • {formatDuration(file.duration)} • {file.width}×{file.height}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyBlobUrl(file.blobUrl, file.name)}
              className={isCopied ? 'text-green-600' : ''}
              aria-label="Copy shareable link"
            >
              {isCopied ? <CheckCircle className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDownload(file)}
              className="text-indigo-600 hover:text-indigo-700"
              aria-label="Download video"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleFileRemove(file.id)}
              className="text-red-600 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="border-t border-border bg-background p-3">
          <video
            ref={(el) => { if (el) videoRefs.current.set(file.id, el); }}
            src={file.blobUrl}
            controls
            className="w-full h-48 rounded border border-border"
            preload="metadata"
          />
        </div>
      </div>
    );
  };

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'Video & Audio', href: '/tools/video' },
    { label: videoToLinkT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={videoToLinkT.title}
      subtitle={videoToLinkT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Quick Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => document.getElementById('video-upload')?.click()} disabled={isProcessing}>
                <FilePlus className="h-4 w-4 mr-2" />
                Add Videos
              </Button>
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
            <input
              type="file"
              accept="video/*"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="video-upload"
              disabled={isProcessing}
            />
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Share Settings" description="">
            <div className="space-y-3">
              <p className="text-sm text-foreground-muted">
                Each video gets an instant blob URL. Share the link directly — no upload required.
              </p>
              <div className="text-sm text-foreground-muted">
                {files.length} video(s) • {formatDuration(totalDuration)} total
              </div>
              <div className="p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg text-sm text-amber-300">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="block mb-1">Important:</strong>
                    <span>Blob URLs are local to this browser session. They are not permanent links and will expire when you close this tab.</span>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-indigo-500/20 border border-indigo-500/30 rounded-lg text-sm text-indigo-300">
                <strong>Privacy:</strong> Videos never leave your device. All processing happens locally.
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Video Files"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="video/*"
              multiple
              onChange={handleFilesChange}
              className="hidden"
              id="video-upload-main"
              disabled={isProcessing}
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('video-upload-main')?.click()} disabled={isProcessing}>
              <FilePlus className="h-3 w-3 mr-1" />
              Add Videos
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileVideo className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Drag and drop video files</p>
            <p className="text-sm mt-1">Instant shareable links • MP4, WebM, MOV • Max 500MB</p>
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
          <span>{files.length} video(s)</span>
          <span>{formatDuration(totalDuration)} total</span>
        </div>
      </WorkspacePreview>

      <WorkspacePreview
        title="Share Links"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Ready to Share', value: files.length > 0 ? 'Yes' : 'Add videos', icon: files.length > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Links', value: files.length, icon: <Link2 className="h-5 w-5 text-gray-500" /> },
          { label: 'Session', value: 'Active', icon: <Hash className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <Link2 className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Add videos to generate shareable links</p>
          </>
        }
        toolbar={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/20 border border-amber-500/40 rounded-lg text-amber-300 text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>Blob URLs are local & temporary — they expire when you close this tab</span>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {files.map(file => (
            <div key={file.id} className="p-4 bg-background border border-border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-foreground truncate max-w-[300px]">{file.name}</p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyBlobUrl(file.blobUrl, file.name)}
                    className={copiedUrl === file.name ? 'text-green-600' : ''}
                  >
                    {copiedUrl === file.name ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <a href={file.blobUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700 text-sm">
                    <ExternalLink className="h-4 w-4" />
                    Open
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-foreground-muted">
                <code className="px-2 py-1 bg-surface-100 rounded font-mono text-indigo-700 break-all max-w-full">{file.blobUrl}</code>
              </div>
            </div>
          ))}
          {files.length === 0 && (
            <p className="text-center text-foreground-muted py-8">Add videos above to generate shareable links</p>
          )}
        </div>
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-border pt-8">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
          <ul className="space-y-3">
            {videoToLinkT.features.map((feature, index) => (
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
            {videoToLinkT.useCases.map((useCase, index) => (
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
            {videoToLinkT.faq.map((faq, index) => (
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