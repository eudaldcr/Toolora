import { ImageFile, ProcessingOptions, ProcessingResult, Preset } from '@/types';
import imageCompression from 'browser-image-compression';

export function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

export async function processImage(
  file: File,
  options: ProcessingOptions,
  preset?: Preset
): Promise<ProcessingResult> {
  const { width: origWidth, height: origHeight } = await getImageDimensions(file);
  const originalSize = file.size;

  let targetWidth = options.customWidth || preset?.width || origWidth;
  let targetHeight = options.customHeight || preset?.height || origHeight;
  const maintainAspectRatio = options.maintainAspectRatio ?? preset?.maintainAspectRatio ?? true;

  if (maintainAspectRatio && (targetWidth > 0 || targetHeight > 0)) {
    const aspectRatio = origWidth / origHeight;
    if (targetWidth > 0 && targetHeight === 0) {
      targetHeight = Math.round(targetWidth / aspectRatio);
    } else if (targetHeight > 0 && targetWidth === 0) {
      targetWidth = Math.round(targetHeight * aspectRatio);
    } else if (targetWidth > 0 && targetHeight > 0) {
      const targetAspectRatio = targetWidth / targetHeight;
      if (targetAspectRatio > aspectRatio) {
        targetWidth = Math.round(targetHeight * aspectRatio);
      } else {
        targetHeight = Math.round(targetWidth / aspectRatio);
      }
    }
  }

  const outputFormat = options.format === 'original' ? getMimeType(file.name) : `image/${options.format}`;
  const quality = options.quality;

  try {
    const compressedFile = await imageCompression(file, {
      maxSizeMB: 100,
      maxWidthOrHeight: Math.max(targetWidth, targetHeight),
      useWebWorker: true,
      fileType: outputFormat,
      initialQuality: quality,
      alwaysKeepResolution: !options.operations.resize,
    });

    const processedSize = compressedFile.size;
    const { width: procWidth, height: procHeight } = await getImageDimensions(compressedFile);
    const reduction = ((originalSize - processedSize) / originalSize) * 100;

    const url = URL.createObjectURL(compressedFile);

    return {
      id: crypto.randomUUID(),
      originalName: file.name,
      originalSize,
      originalWidth: origWidth,
      originalHeight: origHeight,
      processedSize,
      processedWidth: procWidth,
      processedHeight: procHeight,
      format: options.format,
      reduction: Math.round(reduction * 10) / 10,
      blob: compressedFile,
      url,
    };
  } catch (error) {
    throw new Error(`Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function getMimeType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'bmp':
      return 'image/bmp';
    case 'tiff':
    case 'tif':
      return 'image/tiff';
    default:
      return 'image/jpeg';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function formatDimension(width: number, height: number): string {
  return `${width} × ${height}px`;
}

export function generateFileName(
  originalName: string,
  format: string,
  pattern?: string,
  index?: number
): string {
  const baseName = originalName.replace(/\.[^/.]+$/, '');
  const ext = format === 'original' ? originalName.split('.').pop() : format;

  if (pattern) {
    let name = pattern
      .replace('{name}', baseName)
      .replace('{index}', String(index || 1).padStart(3, '0'))
      .replace('{date}', new Date().toISOString().split('T')[0])
      .replace('{time}', new Date().toTimeString().split(' ')[0].replace(/:/g, '-'));
    return `${name}.${ext}`;
  }

  return `${baseName}.${ext}`;
}

export function validateImageFile(file: File, limits: { maxFileSize: number; allowedImageTypes: string[] }): string | null {
  if (file.size > limits.maxFileSize) {
    return `File size exceeds ${formatFileSize(limits.maxFileSize)} limit`;
  }
  if (!limits.allowedImageTypes.includes(file.type)) {
    return `Unsupported file type: ${file.type}`;
  }
  return null;
}

export function revokeObjectURLs(urls: string[]): void {
  urls.forEach(url => URL.revokeObjectURL(url));
}