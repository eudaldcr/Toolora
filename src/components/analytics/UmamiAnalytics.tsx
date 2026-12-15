'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { routing } from '@/lib/i18n/routing';

declare global {
  interface Window {
    umami: {
      track: (eventName: string, eventData?: Record<string, unknown>) => void;
      trackView: (url?: string) => void;
    };
  }
}

const SCRIPT_URL = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export function UmamiAnalytics(): null {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialized = useRef(false);

  useEffect(() => {
    if (!SCRIPT_URL || !WEBSITE_ID) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Umami] Not configured - missing environment variables');
      }
      return;
    }

    if (initialized.current) return;
    initialized.current = true;

    const script = document.createElement('script');
    script.async = true;
    script.defer = true;
    script.src = SCRIPT_URL;
    script.setAttribute('data-website-id', WEBSITE_ID);
    script.setAttribute('data-domains', 'toolora.com');
    script.setAttribute('data-auto-track', 'false');

    document.head.appendChild(script);

    script.onload = () => {
      if (window.umami) {
        trackPageView();
      }
    };
  }, []);

  useEffect(() => {
    if (!SCRIPT_URL || !WEBSITE_ID || !window.umami) return;
    trackPageView();
  }, [pathname, searchParams]);

  const trackPageView = () => {
    if (window.umami) {
      const url = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      window.umami.trackView(url);
    }
  };

  return null;
}

export function trackEvent(eventName: string, eventData?: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && window.umami) {
    window.umami.track(eventName, eventData);
  } else if (process.env.NODE_ENV === 'development') {
    console.log('[Umami] Event queued (not loaded):', eventName, eventData);
  }
}

export const analyticsEvents = {
  toolOpen: (toolName: string, category: string, language: string) =>
    trackEvent('tool_open', { tool_name: toolName, category, language }),

  toolStart: (toolName: string, category: string, language: string, fileCount?: number) =>
    trackEvent('tool_start', {
      tool_name: toolName,
      category,
      language,
      file_count_bucket: fileCount ? getFileCountBucket(fileCount) : undefined,
    }),

  toolComplete: (toolName: string, category: string, language: string, success: boolean, fileCount?: number) =>
    trackEvent('tool_complete', {
      tool_name: toolName,
      category,
      language,
      processing_success: success,
      file_count_bucket: fileCount ? getFileCountBucket(fileCount) : undefined,
    }),

  fileDownload: (toolName: string, format: string, language: string) =>
    trackEvent('file_download', { tool_name: toolName, format, language }),

  languageChange: (fromLanguage: string, toLanguage: string) =>
    trackEvent('language_change', { from: fromLanguage, to: toLanguage }),

  searchTool: (query: string, language: string, resultsCount: number) =>
    trackEvent('search_tool', { query, language, results_count: resultsCount }),

  imageBatchStart: (fileCount: number, presetName: string | null, language: string) =>
    trackEvent('image_batch_start', {
      file_count_bucket: getFileCountBucket(fileCount),
      preset_name: presetName,
      language,
    }),

  imageBatchComplete: (fileCount: number, successCount: number, presetName: string | null, language: string) =>
    trackEvent('image_batch_complete', {
      file_count_bucket: getFileCountBucket(fileCount),
      success_count: successCount,
      preset_name: presetName,
      language,
    }),

  presetSelected: (presetName: string, category: string, language: string) =>
    trackEvent('preset_selected', { preset_name: presetName, category, language }),

  zipDownload: (toolName: string, fileCount: number, language: string) =>
    trackEvent('zip_download', {
      tool_name: toolName,
      file_count_bucket: getFileCountBucket(fileCount),
      language,
    }),
};

function getFileCountBucket(count: number): string {
  if (count === 1) return '1';
  if (count <= 5) return '2-5';
  if (count <= 10) return '6-10';
  if (count <= 25) return '11-25';
  return '26+';
}

export function useAnalytics() {
  return {
    trackEvent,
    ...analyticsEvents,
  };
}