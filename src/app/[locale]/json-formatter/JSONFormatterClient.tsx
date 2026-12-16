'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X, Braces, Minimize, Maximize2, Search, Type } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface JSONFormatterTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface JSONNode {
  key?: string;
  value: unknown;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  path: string;
  expanded: boolean;
  depth: number;
  parent?: JSONNode;
  children?: JSONNode[];
}

interface JSONFormatterClientProps {
  locale: string;
}

export function JSONFormatterClient({ locale }: JSONFormatterClientProps) {
  const t = useTranslations('jsonFormatter');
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

  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [indent, setIndent] = useState(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [minify, setMinify] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const jsonFormatterT = t as unknown as JSONFormatterTranslations;

  const parseAndFormat = useCallback(() => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      if (minify) {
        setOutput(JSON.stringify(parsed));
      } else {
        const replacer = sortKeys ? (key: string, value: unknown) => {
          if (value && typeof value === 'object' && !Array.isArray(value)) {
            return Object.keys(value).sort().reduce((acc, k) => {
              acc[k] = (value as Record<string, unknown>)[k];
              return acc;
            }, {} as Record<string, unknown>);
          }
          return value;
        } : undefined;
        setOutput(JSON.stringify(parsed, replacer, indent));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON');
      setOutput('');
    }
  }, [input, indent, sortKeys, minify]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    setError(null);
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    try {
      const content = await file.text();
      setInput(content);
      setError(null);
    } catch {
      setError('Failed to read file');
    }
    if (e.target) e.target.value = '';
  }, []);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput('');
    setError(null);
    setExpandedPaths(new Set());
    setSearchQuery('');
  }, []);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      setError('Failed to copy to clipboard');
    }
  }, [output]);

  const handleDownload = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [output]);

  const handleMinify = useCallback(() => {
    setMinify(!minify);
    parseAndFormat();
  }, [minify, parseAndFormat]);

  const handleSortKeys = useCallback(() => {
    setSortKeys(!sortKeys);
    parseAndFormat();
  }, [sortKeys, parseAndFormat]);

  const handleIndentChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setIndent(parseInt(e.target.value, 10));
  }, []);

  useMemo(() => {
    const timeout = setTimeout(() => {
      parseAndFormat();
    }, 300);
    return () => clearTimeout(timeout);
  }, [input, indent, sortKeys, minify, parseAndFormat]);

  const stats: MetricItem[] = [
    { label: 'Input Size', value: `${(input.length / 1024).toFixed(1)} KB`, icon: <FileText className="h-5 w-5 text-blue-500" /> },
    { label: 'Output Size', value: `${(output.length / 1024).toFixed(1)} KB`, icon: <FileText className="h-5 w-5 text-green-500" /> },
    { label: 'Lines', value: output.split('\n').length.toString(), icon: <Type className="h-5 w-5 text-purple-500" /> },
    { label: 'Status', value: error ? 'Error' : output ? 'Valid' : 'Ready', icon: error ? <AlertCircle className="h-5 w-5 text-red-500" /> : output ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Braces className="h-5 w-5 text-gray-500" /> },
  ];

  const breadcrumbs = [
    { label: common('tools'), href: '/tools' },
    { label: 'Developer Tools', href: '/tools/developer' },
    { label: jsonFormatterT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={jsonFormatterT.title}
      subtitle={jsonFormatterT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Input Options" description="">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{common('indent') || 'Indentation'}</label>
                <select value={indent} onChange={handleIndentChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option value={2}>2 spaces</option>
                  <option value={4}>4 spaces</option>
                  <option value={1}>\t tab</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="sort-keys" checked={sortKeys} onChange={handleSortKeys} className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" />
                <label htmlFor="sort-keys" className="text-sm text-gray-700">{common('sortKeys') || 'Sort keys'}</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="minify" checked={minify} onChange={handleMinify} className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" />
                <label htmlFor="minify" className="text-sm text-gray-700">{common('minify') || 'Minify'}</label>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Actions" description="">
            <div className="space-y-2">
              <Button onClick={handleCopy} disabled={!output} className="w-full justify-start gap-2">
                <Copy className="h-4 w-4" />
                {common('copy')}
              </Button>
              <Button variant="secondary" onClick={handleDownload} disabled={!output} className="w-full justify-start gap-2">
                <Download className="h-4 w-4" />
                {common('download')}
              </Button>
              <Button variant="outline" onClick={handleClear} disabled={!input && !output} className="w-full justify-start gap-2">
                <Trash2 className="h-4 w-4" />
                {common('clear')}
              </Button>
              <div className="pt-2 border-t border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">{common('loadFile') || 'Load from file'}</label>
                <input type="file" accept=".json,.txt" onChange={handleFileChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Validation" description="">
            <div className="space-y-2">
              {error ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
                  <p className="font-medium">{common('error') || 'Error'}</p>
                  <p>{error}</p>
                </div>
              ) : output ? (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700" role="status">
                  <p className="font-medium">{common('valid') || 'Valid JSON'}</p>
                  <p>{common('readyToCopy') || 'Ready to copy or download'}</p>
                </div>
              ) : (
                <p className="text-sm text-gray-500">{common('enterJson') || 'Enter JSON to validate'}</p>
              )}
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Input"
        metrics={stats}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">{common('indent') || 'Indent'}</label>
            <select value={indent} onChange={handleIndentChange} className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500">
              <option value={2}>2</option>
              <option value={4}>4</option>
              <option value={1}>Tab</option>
            </select>
          </div>
        }
        emptyState={
          <>
            <Braces className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Paste or type JSON here</p>
            <p className="text-sm mt-1">Or load from a .json file</p>
          </>
        }
      >
        <textarea
          value={input}
          onChange={handleInputChange}
          placeholder='{ "example": "json" }'
          className="w-full min-h-[300px] px-4 py-3 text-sm font-mono text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          spellCheck={false}
          aria-label="JSON input"
        />
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            <strong>{common('error') || 'Error'}:</strong> {error}
          </div>
        )}
      </WorkspacePreview>

      <WorkspacePreview
        title="Output"
        commonTranslations={commonTranslations}
        metrics={[]}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!output}>
              <Copy className="h-3 w-3 mr-1" />
              {common('copy')}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownload} disabled={!output}>
              <Download className="h-3 w-3 mr-1" />
              {common('download')}
            </Button>
          </div>
        }
        emptyState={
          <>
            <Braces className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Formatted JSON will appear here</p>
          </>
        }
      >
        {error ? (
          <div className="w-full min-h-[200px] px-4 py-3 text-sm font-mono text-red-600 bg-red-50 border border-red-200 rounded-lg overflow-x-auto">
            <pre><code>{error}</code></pre>
          </div>
        ) : (
          <pre className="w-full min-h-[200px] px-4 py-3 text-sm font-mono text-gray-900 bg-gray-50 border border-gray-200 rounded-lg overflow-x-auto">
            <code>{output || 'Valid JSON will appear here...'}</code>
          </pre>
        )}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {jsonFormatterT.features?.map((feature, index) => (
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
            {jsonFormatterT.useCases?.map((useCase, index) => (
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
            {jsonFormatterT.faq?.map((faq, index) => (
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