export interface Tool {
  id: string;
  category: string;
  name: { en: string; es: string };
  description: { en: string; es: string };
  href: { en: string; es: string };
  icon: string;
  featured: boolean;
  isStudio?: boolean;
}

export interface Category {
  id: string;
  name: { en: string; es: string };
  description: { en: string; es: string };
  icon: string;
  href: { en: string; es: string };
}

export interface Preset {
  id: string;
  name: { en: string; es: string };
  description: { en: string; es: string };
  width: number;
  height: number;
  format: 'webp' | 'jpeg' | 'png' | 'original';
  quality: number;
  maintainAspectRatio: boolean;
  isCustom?: boolean;
}

export interface Limits {
  maxFiles: number;
  maxFileSize: number;
  maxTotalSize: number;
  allowedImageTypes: string[];
  allowedPdfTypes: string[];
}

export interface ImageFile {
  id: string;
  file: File;
  preview: string;
  name: string;
  size: number;
  type: string;
  width?: number;
  height?: number;
  selected: boolean;
  error?: string;
  processed?: {
    blob: Blob;
    url: string;
    size: number;
    width: number;
    height: number;
    format: string;
  };
}

export interface ProcessingOptions {
  preset?: Preset;
  customWidth?: number;
  customHeight?: number;
  format: 'webp' | 'jpeg' | 'png' | 'original';
  quality: number;
  maintainAspectRatio: boolean;
  operations: {
    resize: boolean;
    compress: boolean;
    convert: boolean;
    rename: boolean;
  };
  renamePattern?: string;
}

export interface ProcessingResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  processedSize: number;
  processedWidth: number;
  processedHeight: number;
  format: string;
  reduction: number;
  blob: Blob;
  url: string;
  error?: string;
}

export interface BatchProcessingState {
  files: ImageFile[];
  results: ProcessingResult[];
  isProcessing: boolean;
  progress: number;
  currentFileIndex: number;
  errors: string[];
  cancelled: boolean;
}

export interface SEOData {
  title: string;
  description: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;
  hreflang?: { en: string; es: string };
  structuredData?: object;
}

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, string | number | boolean>;
}

export interface AdSlotProps {
  slotName: string;
  className?: string;
  style?: React.CSSProperties;
}