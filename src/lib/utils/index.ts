export function cn(...classes: (string | boolean | undefined | null | Record<string, boolean>)[]): string {
  return classes
    .filter((cls): cls is string | Record<string, boolean> => Boolean(cls))
    .map(cls => {
      if (typeof cls === 'string') return cls;
      if (typeof cls === 'object' && cls !== null) return Object.entries(cls).filter(([_, v]) => v).map(([k]) => k).join(' ');
      return '';
    })
    .join(' ');
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadBlobsAsZip(
  blobs: { blob: Blob; name: string }[],
  zipName: string
): void {
  import('jszip').then(JSZip => {
    const zip = new JSZip.default();
    blobs.forEach(({ blob, name }) => {
      zip.file(name, blob);
    });
    zip.generateAsync({ type: 'blob' }).then(content => {
      downloadBlob(content, zipName);
    });
  });
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function parsePageRanges(ranges: string, maxPages: number): number[] {
  const indices = new Set<number>();
  const parts = ranges.split(',').map(p => p.trim());

  for (const part of parts) {
    if (part.includes('-')) {
      const [start, end] = part.split('-').map(n => parseInt(n.trim(), 10) - 1);
      for (let i = start; i <= end && i < maxPages; i++) {
        if (i >= 0) indices.add(i);
      }
    } else {
      const index = parseInt(part, 10) - 1;
      if (index >= 0 && index < maxPages) indices.add(index);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

export function removeFileExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function calculatePercentage(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export function calculatePercentageChange(original: number, newValue: number): number {
  if (original === 0) return 0;
  return Math.round(((newValue - original) / original) * 1000) / 10;
}

export function estimateReadingTime(words: number, wpm: number = 200): number {
  return Math.ceil(words / wpm);
}

export function estimateSpeakingTime(words: number, wpm: number = 130): number {
  return Math.ceil(words / wpm);
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

export function countCharacters(text: string, includeSpaces: boolean = true): number {
  return includeSpaces ? text.length : text.replace(/\s/g, '').length;
}

export function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
}

export function countParagraphs(text: string): number {
  return text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
}

export function getKeywordDensity(text: string, topN: number = 10): { word: string; count: number; percentage: number }[] {
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3);

  const freq: Record<string, number> = {};
  words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });

  const total = words.length;
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word, count]) => ({
      word,
      count,
      percentage: Math.round((count / total) * 1000) / 10,
    }));
}

export function generatePassword(
  length: number,
  options: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
    excludeAmbiguous: boolean;
  }
): string {
  let charset = '';
  if (options.uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (options.lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (options.numbers) charset += '0123456789';
  if (options.symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (options.excludeAmbiguous) {
    charset = charset.replace(/[il1Lo0O]/g, '');
  }

  if (charset.length === 0) charset = 'abcdefghijklmnopqrstuvwxyz';

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, x => charset[x % charset.length]).join('');
}

export function calculatePasswordEntropy(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  return Math.log2(Math.pow(pool, password.length));
}

export function getPasswordStrength(entropy: number): { label: string; color: string; score: number } {
  if (entropy < 28) return { label: 'Very Weak', color: 'text-red-500', score: 1 };
  if (entropy < 36) return { label: 'Weak', color: 'text-orange-500', score: 2 };
  if (entropy < 60) return { label: 'Fair', color: 'text-yellow-500', score: 3 };
  if (entropy < 72) return { label: 'Good', color: 'text-lime-500', score: 4 };
  return { label: 'Strong', color: 'text-green-500', score: 5 };
}

export function calculatePercentageOf(value: number, percentage: number): number {
  return (value * percentage) / 100;
}

export function calculateWhatPercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return (value / total) * 100;
}

export function calculatePercentageIncrease(original: number, newValue: number): number {
  if (original === 0) return 0;
  return ((newValue - original) / original) * 100;
}

export function calculatePercentageDecrease(original: number, newValue: number): number {
  if (original === 0) return 0;
  return ((original - newValue) / original) * 100;
}

export function calculateOriginalValue(final: number, percentage: number): number {
  return final / (1 + percentage / 100);
}

export function calculatePercentageDifference(value1: number, value2: number): number {
  const avg = (value1 + value2) / 2;
  if (avg === 0) return 0;
  return (Math.abs(value1 - value2) / avg) * 100;
}