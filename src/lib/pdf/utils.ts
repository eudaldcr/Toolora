import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';

export interface PDFFileInfo {
  file: File;
  name: string;
  size: number;
  pageCount: number;
  pages: PDFPageInfo[];
}

export interface PDFPageInfo {
  index: number;
  width: number;
  height: number;
  selected: boolean;
}

export async function loadPDF(file: File): Promise<PDFFileInfo> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();

  const pages: PDFPageInfo[] = [];
  for (let i = 0; i < pageCount; i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();
    pages.push({
      index: i,
      width,
      height,
      selected: true,
    });
  }

  return {
    file,
    name: file.name,
    size: file.size,
    pageCount,
    pages,
  };
}

export async function mergePDFs(files: PDFFileInfo[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const fileInfo of files) {
    const arrayBuffer = await fileInfo.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    const selectedPages = fileInfo.pages.filter(p => p.selected);
    const pageIndices = selectedPages.map(p => p.index);

    const copiedPages = await mergedPdf.copyPages(pdfDoc, pageIndices);
    copiedPages.forEach(page => mergedPdf.addPage(page));
  }

  return mergedPdf.save();
}

export async function splitPDF(
  fileInfo: PDFFileInfo,
  ranges: string
): Promise<{ name: string; data: Uint8Array }[]> {
  const arrayBuffer = await fileInfo.file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();

  const pageIndices = parsePageRanges(ranges, pageCount);
  const results: { name: string; data: Uint8Array }[] = [];

  for (const index of pageIndices) {
    const newPdf = await PDFDocument.create();
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [index]);
    newPdf.addPage(copiedPage);
    const data = await newPdf.save();

    const baseName = fileInfo.name.replace(/\.pdf$/i, '');
    results.push({
      name: `${baseName}_page_${index + 1}.pdf`,
      data,
    });
  }

  return results;
}

export async function splitPDFByRange(
  fileInfo: PDFFileInfo,
  ranges: string
): Promise<{ name: string; data: Uint8Array }[]> {
  const arrayBuffer = await fileInfo.file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();

  const rangeGroups = parseRangeGroups(ranges, pageCount);
  const results: { name: string; data: Uint8Array }[] = [];

  for (let i = 0; i < rangeGroups.length; i++) {
    const indices = rangeGroups[i];
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, indices);
    copiedPages.forEach(page => newPdf.addPage(page));
    const data = await newPdf.save();

    const baseName = fileInfo.name.replace(/\.pdf$/i, '');
    const rangeStr = indices.length === 1
      ? `page_${indices[0] + 1}`
      : `pages_${indices[0] + 1}-${indices[indices.length - 1] + 1}`;

    results.push({
      name: `${baseName}_${rangeStr}.pdf`,
      data,
    });
  }

  return results;
}

function parsePageRanges(ranges: string, maxPages: number): number[] {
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

function parseRangeGroups(ranges: string, maxPages: number): number[][] {
  const groups: number[][] = [];
  const parts = ranges.split(',').map(p => p.trim());

  for (const part of parts) {
    if (part.includes('-')) {
      const [start, end] = part.split('-').map(n => parseInt(n.trim(), 10) - 1);
      const group: number[] = [];
      for (let i = start; i <= end && i < maxPages; i++) {
        if (i >= 0) group.push(i);
      }
      if (group.length > 0) groups.push(group);
    } else {
      const index = parseInt(part, 10) - 1;
      if (index >= 0 && index < maxPages) groups.push([index]);
    }
  }

  return groups;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export async function extractPages(
  file: File,
  pageIndices: number[]
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
  copiedPages.forEach(page => newPdf.addPage(page));
  return newPdf.save();
}

export function validatePDFFile(file: File): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return 'File must be a PDF';
  }
  if (file.size === 0) {
    return 'File is empty';
  }
  return null;
}

export function validateImageFile(file: File): string | null {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff'];
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tiff', '.tif'];

  if (!allowedTypes.includes(file.type) && !allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))) {
    return 'File must be an image (PNG, JPG, WebP, GIF, BMP, TIFF)';
  }
  if (file.size === 0) {
    return 'File is empty';
  }
  if (file.size > 20 * 1024 * 1024) {
    return 'File too large (max 20MB)';
  }
  return null;
}

export function validateVideoFile(file: File): string | null {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
  const allowedExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];

  if (!allowedTypes.includes(file.type) && !allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))) {
    return 'File must be a video (MP4, WebM, MOV, AVI, MKV)';
  }
  if (file.size === 0) {
    return 'File is empty';
  }
  if (file.size > 500 * 1024 * 1024) {
    return 'File too large (max 500MB)';
  }
  return null;
}