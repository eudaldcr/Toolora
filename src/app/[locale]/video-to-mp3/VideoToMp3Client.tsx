'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { FilePlus, Download, Trash2, GripVertical, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, FileVideo, X, Music, Copy, Eye, Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Clock, FileText, Settings, Image, Hash, Share2, ExternalLink, RotateCcw, Mic2 } from 'lucide-react';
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

interface AudioBlobInfo {
  blob: Blob;
  url: string;
  format: 'mp3' | 'wav';
  duration: number;
  size: number;
}

interface VideoToMp3Translations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface VideoToMp3ClientProps {
  locale: string;
}

export default function VideoToMp3Client({ locale }: VideoToMp3ClientProps) {
  const t = useTranslations('videoToMp3');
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

  const videoToMp3T: VideoToMp3Translations = {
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

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'Video & Audio', href: `/${locale}/tools/video` },
    { label: videoToMp3T.title, current: true },
  ];

  const [files, setFiles] = useState<VideoFileInfo[]>([]);
  const [audioBlobs, setAudioBlobs] = useState<Map<string, AudioBlobInfo>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [outputFormat, setOutputFormat] = useState<'mp3' | 'wav'>('mp3');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);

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
    const audioInfo = audioBlobs.get(id);
    if (audioInfo) {
      URL.revokeObjectURL(audioInfo.url);
    }
    setFiles(prev => prev.filter(f => f.id !== id));
    setAudioBlobs(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, [files, audioBlobs]);

  const handleClearAll = useCallback(() => {
    files.forEach(f => URL.revokeObjectURL(f.blobUrl));
    audioBlobs.forEach(a => URL.revokeObjectURL(a.url));
    setFiles([]);
    setAudioBlobs(new Map());
    setErrors([]);
  }, [files, audioBlobs]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setAudioBlobs(new Map());
  }, []);

  const extractAudio = useCallback(async (videoBlobUrl: string, format: 'mp3' | 'wav', onProgress: (p: number) => void): Promise<AudioBlobInfo> => {
    return new Promise(async (resolve, reject) => {
      try {
        const video = document.createElement('video');
        video.src = videoBlobUrl;
        video.crossOrigin = 'anonymous';

        await new Promise<void>((res, rej) => {
          video.onloadedmetadata = () => res();
          video.onerror = () => rej(new Error('Failed to load video'));
        });

        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const audioContext = audioContextRef.current;

        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const source = audioContext.createMediaElementSource(video);
        const destination = audioContext.createMediaStreamDestination();
        source.connect(destination);
        source.connect(audioContext.destination);

        const mediaRecorder = new MediaRecorder(destination.stream, {
          mimeType: format === 'mp3' ? 'audio/mp3' : 'audio/wav'
        });

        const chunks: BlobPart[] = [];
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: format === 'mp3' ? 'audio/mp3' : 'audio/wav' });
          const url = URL.createObjectURL(blob);
          resolve({
            blob,
            url,
            format,
            duration: video.duration,
            size: blob.size
          });
        };

        mediaRecorder.onerror = (e) => reject(new Error('Recording failed'));

        video.currentTime = 0;
        mediaRecorder.start(100);
        video.play();

        const checkProgress = setInterval(() => {
          if (video.currentTime >= video.duration || video.ended) {
            clearInterval(checkProgress);
            mediaRecorder.stop();
            video.pause();
            onProgress(100);
          } else {
            onProgress(Math.round((video.currentTime / video.duration) * 100));
          }
        }, 100);

        video.onended = () => {
          clearInterval(checkProgress);
          mediaRecorder.stop();
        };
      } catch (error) {
        reject(error);
      }
    });
  }, []);

  const handleConvert = useCallback(async () => {
    if (files.length === 0) {
      setErrors(['Please add at least one video file to convert']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);

    try {
      const newAudioBlobs = new Map<string, AudioBlobInfo>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(Math.round((i / files.length) * 100));

        const audioInfo = await extractAudio(file.blobUrl, outputFormat, (p) => {
          setProgress(Math.round((i / files.length) * 100) + Math.round(p / files.length));
        });

        newAudioBlobs.set(file.id, audioInfo);
      }

      setAudioBlobs(newAudioBlobs);
      setProgress(100);
    } catch (error) {
      setErrors(['Audio extraction failed: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    } finally {
      setIsProcessing(false);
    }
  }, [files, outputFormat, extractAudio]);

  const handleDownload = useCallback((fileId: string) => {
    const audioInfo = audioBlobs.get(fileId);
    if (!audioInfo) return;
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    const url = audioInfo.url;
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.(mp4|webm|mov|avi|mkv)$/i, `.${audioInfo.format}`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [audioBlobs, files]);

  const handleDownloadAll = useCallback(async () => {
    if (audioBlobs.size === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    audioBlobs.forEach((audioInfo, fileId) => {
      const file = files.find(f => f.id === fileId);
      if (file) {
        zip.file(file.name.replace(/\.(mp4|webm|mov|avi|mkv)$/i, `.${audioInfo.format}`), audioInfo.blob);
      }
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audio-extracted-${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [audioBlobs, files]);

  useEffect(() => {
    return () => {
      files.forEach(f => URL.revokeObjectURL(f.blobUrl));
      audioBlobs.forEach(a => URL.revokeObjectURL(a.url));
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [files, audioBlobs]);

  const totalDuration = files.reduce((sum, f) => sum + f.duration, 0);
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const metrics: MetricItem[] = [
    { label: 'Videos', value: files.length, icon: <FileVideo className="h-5 w-5 text-indigo-500" /> },
    { label: 'Total Duration', value: formatDuration(totalDuration), icon: <Clock className="h-5 w-5 text-green-500" /> },
    { label: 'Total Size', value: formatFileSize(totalSize), icon: <Download className="h-5 w-5 text-gray-500" /> },
    { label: audioBlobs.size > 0 ? 'Extracted' : 'Pending', value: audioBlobs.size > 0 ? '✓' : '—', icon: audioBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
  ];

  const renderFileRow = (file: VideoFileInfo, index: number) => {
    const hasAudioBlob = audioBlobs.has(file.id);
    const audioInfo = audioBlobs.get(file.id);
    const isCopied = copiedUrl === file.name;

    return (
      <div key={file.id} className="border border-border rounded-lg overflow-hidden group">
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
            {hasAudioBlob && audioInfo && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(file.id)}
                className="text-green-600 hover:text-green-700"
                aria-label="Download audio"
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

        <div className="border-t border-border bg-background p-3">
          <video
            ref={(el) => { if (el) videoRefs.current.set(file.id, el); }}
            src={file.blobUrl}
            controls
            className="w-full h-48 rounded border border-border"
            preload="metadata"
          />
          {hasAudioBlob && audioInfo && (
            <div className="mt-2 flex items-center gap-3 p-2 bg-success-50 border border-success-200 rounded-lg">
              <Mic2 className="h-5 w-5 text-success-600" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-success-800">Audio extracted ({audioInfo.format.toUpperCase()})</p>
                <p className="text-xs text-success-700">
                  {formatDuration(audioInfo.duration)} • {formatFileSize(audioInfo.size)}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDownload(file.id)}>
                <Download className="h-3 w-3 mr-1" />
                Download
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <WorkspaceLayout
      title={videoToMp3T.title}
      subtitle={videoToMp3T.subtitle}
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
              <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleClearAll} disabled={files.length === 0 || isProcessing}>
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

          <WorkspaceSidebar title="Output Format" description="">
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="format"
                  value="mp3"
                  checked={outputFormat === 'mp3'}
                  onChange={() => setOutputFormat('mp3')}
                  className="h-4 w-4 text-indigo-600 border-border focus:ring-indigo-500"
                />
                <div>
                  <p className="font-medium text-foreground">MP3</p>
                  <p className="text-xs text-foreground-muted">Compressed, smaller files</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="format"
                  value="wav"
                  checked={outputFormat === 'wav'}
                  onChange={() => setOutputFormat('wav')}
                  className="h-4 w-4 text-indigo-600 border-border focus:ring-indigo-500"
                />
                <div>
                  <p className="font-medium text-foreground">WAV</p>
                  <p className="text-xs text-foreground-muted">Uncompressed, higher quality</p>
                </div>
              </label>
              <div className="text-sm text-foreground-muted pt-2 border-t border-border">
                {files.length} video(s) • {formatDuration(totalDuration)} total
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
            <p className="text-sm mt-1">Extract audio to MP3/WAV • MP4, WebM, MOV • Max 500MB</p>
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
        title="Extract & Download"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Status', value: audioBlobs.size > 0 ? 'Ready' : files.length > 0 ? 'Ready to extract' : 'Add videos', icon: audioBlobs.size > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : files.length > 0 ? <Music className="h-5 w-5 text-indigo-500" /> : <AlertCircle className="h-5 w-5 text-gray-400" /> },
          { label: 'Format', value: outputFormat.toUpperCase(), icon: <Music className="h-5 w-5 text-gray-500" /> },
          { label: 'Extracted', value: audioBlobs.size, icon: <Download className="h-5 w-5 text-gray-500" /> },
        ]}
        emptyState={
          <>
            <Music className="mx-auto h-12 w-12 text-surface-300 mb-4" />
            <p>Add videos and select format to enable extraction</p>
          </>
        }
      >
        <ProcessingProgress
          isProcessing={isProcessing}
          progress={progress}
          label={`Extracting ${outputFormat.toUpperCase()} audio...`}
          processedCount={progress}
          totalCount={100}
          onCancel={() => {}}
          commonTranslations={commonTranslations}
        />

        {isProcessing ? null : audioBlobs.size > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success-50 border border-success-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-success-500" />
                <div>
                  <p className="font-medium text-success-800">Extraction Complete</p>
                  <p className="text-sm text-success-700">{audioBlobs.size} audio file(s) extracted</p>
                </div>
              </div>
              <Button onClick={handleDownloadAll}>
                <Download className="h-4 w-4 mr-1" />
                Download All as ZIP
              </Button>
            </div>
            <Button variant="outline" onClick={() => setAudioBlobs(new Map())}>
              Extract Different Files
            </Button>
          </div>
        ) : files.length > 0 ? (
          <Button size="lg" className="w-full" onClick={handleConvert} disabled={files.length === 0 || isProcessing}>
            <Music className="h-5 w-5 mr-2" />
            Extract Audio from {files.length} Video(s)
          </Button>
        ) : null}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-border pt-8">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
          <ul className="space-y-3">
            {videoToMp3T.features.map((feature, index) => (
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
            {videoToMp3T.useCases.map((useCase, index) => (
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
            {videoToMp3T.faq.map((faq, index) => (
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