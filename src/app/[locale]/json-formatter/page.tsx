'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X, Braces, Minimize, Maximize2, Search, Type } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';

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

export default function JSONFormatterPage() {
  const t = useTranslations('jsonFormatter');
  const common = useTranslations('common');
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
    a.download = `formatted-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [output]);

  const handleMinify = useCallback(() => {
    setMinify(true);
    setIndent(0);
    parseAndFormat();
  }, [parseAndFormat]);

  const handleBeautify = useCallback(() => {
    setMinify(false);
    setIndent(2);
    parseAndFormat();
  }, [parseAndFormat]);

  const buildTree = useMemo(() => {
    if (!output) return null;
    try {
      const parsed = JSON.parse(output);
      const buildNode = (value: unknown, path: string, depth: number, parent?: JSONNode, key?: string): JSONNode => {
        const node: JSONNode = {
          key,
          value,
          type: Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value as JSONNode['type'],
          path,
          expanded: expandedPaths.has(path),
          depth,
          parent,
        };
        if (node.type === 'object' && value !== null) {
          const obj = value as Record<string, unknown>;
          const keys = sortKeys ? Object.keys(obj).sort() : Object.keys(obj);
          node.children = keys.map(k => buildNode(obj[k], `${path}.${k}`, depth + 1, node, k));
        } else if (node.type === 'array') {
          const arr = value as unknown[];
          node.children = arr.map((v, i) => buildNode(v, `${path}[${i}]`, depth + 1, node));
        }
        return node;
      };
      return buildNode(parsed, '$', 0);
    } catch {
      return null;
    }
  }, [output, expandedPaths, sortKeys]);

  const toggleExpand = useCallback((path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    if (!buildTree) return;
    const collectPaths = (node: JSONNode) => {
      if (node.children) {
        node.children.forEach(collectPaths);
      }
    };
    const paths = new Set<string>();
    const collect = (node: JSONNode) => {
      paths.add(node.path);
      if (node.children) node.children.forEach(collect);
    };
    collect(buildTree);
    setExpandedPaths(paths);
  }, [buildTree]);

  const collapseAll = useCallback(() => {
    setExpandedPaths(new Set(['$']));
  }, []);

  const stats = useMemo(() => {
    if (!output) return { size: 0, lines: 0, depth: 0 };
    return {
      size: output.length,
      lines: output.split('\n').length,
      depth: 0,
    };
  }, [output]);

  const hasInput = input.trim().length > 0;
  const hasOutput = output.trim().length > 0;

  const metrics: MetricItem[] = [
    { label: 'Input Size', value: `${(input.length / 1024).toFixed(1)} KB`, icon: <FileText className="h-5 w-5 text-gray-500" /> },
    { label: 'Output Size', value: `${(output.length / 1024).toFixed(1)} KB`, icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Lines', value: output.split('\n').length.toString(), icon: <FileText className="h-5 w-5 text-blue-500" /> },
    { label: error ? 'Invalid' : 'Valid', value: error ? '✗' : '✓', icon: error ? <AlertCircle className="h-5 w-5 text-red-500" /> : <CheckCircle className="h-5 w-5 text-green-500" /> },
  ];

  const renderTree = (node: JSONNode, isRoot = true) => {
    const isExpandable = (node.type === 'object' || node.type === 'array') && node.children && node.children.length > 0;
    const isExpanded = expandedPaths.has(node.path);
    const matchSearch = searchQuery && (
      (node.key && node.key.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (typeof node.value === 'string' && node.value.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (typeof node.value === 'number' && String(node.value).includes(searchQuery))
    );

    const typeColors: Record<string, string> = {
      object: 'purple',
      array: 'orange',
      string: 'green',
      number: 'blue',
      boolean: 'pink',
      null: 'gray',
    };
    const color = typeColors[node.type] || 'gray';

    return (
      <div key={node.path} className={`ml-4 ${isRoot ? 'ml-0' : ''}`}>
        <div className={`flex items-start gap-2 ${matchSearch ? 'bg-yellow-50 rounded' : ''}`}>
          {isExpandable && (
            <Button
              variant="ghost"
              size="sm"
              className="p-0.5 mt-0.5"
              onClick={() => toggleExpand(node.path)}
              aria-label={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </Button>
          )}
          {!isExpandable && <span className="w-5" />}

          {node.key !== undefined && (
            <span className="font-mono text-sm text-gray-700 font-medium">
              "{node.key}":
            </span>
          )}

          {node.type === 'object' && node.value !== null ? (
            <span className="font-mono text-sm text-purple-600">{isExpanded ? '{ … }' : '{ }'}</span>
          ) : node.type === 'array' ? (
            <span className="font-mono text-sm text-orange-600">{isExpanded ? '[ … ]' : '[ ]'}</span>
          ) : node.type === 'string' ? (
            <span className="font-mono text-sm text-green-600">"{String(node.value).slice(0, 100)}{String(node.value).length > 100 ? '…' : ''}"</span>
          ) : node.type === 'number' ? (
            <span className="font-mono text-sm text-blue-600">{String(node.value)}</span>
          ) : node.type === 'boolean' ? (
            <span className="font-mono text-sm text-pink-600">{String(node.value)}</span>
          ) : (
            <span className="font-mono text-sm text-gray-400">null</span>
          )}

          {isExpandable && node.children && node.children.length > 0 && (
            <Badge variant="outline" size="sm" className="ml-2 text-xs">
              {node.children.length} {node.type === 'array' ? 'items' : 'keys'}
            </Badge>
          )}
        </div>

        {isExpanded && isExpandable && node.children && (
          <div className="border-l-2 border-gray-100 ml-2 mt-1">
            {node.children.map(child => renderTree(child, false))}
          </div>
        )}
      </div>
    );
  };

  const breadcrumbs = [
    { label: common('tools'), href: `/${t('locale') || 'en'}/tools` },
    { label: 'Developer Tools', href: `/${t('locale') || 'en'}/tools/developer` },
    { label: jsonFormatterT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={jsonFormatterT.title}
      subtitle={jsonFormatterT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      sidebar={
        <>
          <WorkspaceSidebar title="Format Options" description="">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Indentation</label>
                <select
                  value={indent}
                  onChange={(e) => { setIndent(Number(e.target.value)); parseAndFormat(); }}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value={0}>Minify (0)</option>
                  <option value={2}>2 spaces</option>
                  <option value={4}>4 spaces</option>
                  <option value={1}>Tab (\\t)</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sort-keys"
                  checked={sortKeys}
                  onChange={(e) => { setSortKeys(e.target.checked); parseAndFormat(); }}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                />
                <label htmlFor="sort-keys" className="text-sm text-gray-700">Sort keys alphabetically</label>
              </div>
              <div className="flex gap-2">
                <Button variant={minify ? 'primary' : 'outline'} onClick={handleMinify} className="flex-1">
                  <Minimize className="h-4 w-4 mr-1" />
                  Minify
                </Button>
                <Button variant={!minify ? 'primary' : 'outline'} onClick={handleBeautify} className="flex-1">
                  <Braces className="h-4 w-4 mr-1" />
                  Beautify
                </Button>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Actions" description="">
            <div className="space-y-2">
              <Button variant="outline" onClick={() => document.getElementById('json-upload')?.click()} disabled={isProcessing}>
                <FileText className="h-4 w-4 mr-2" />
                Load File
              </Button>
              <Button variant="ghost" onClick={handleClear} disabled={!hasInput && !hasOutput}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear
              </Button>
              <Button variant="ghost" onClick={handleCopy} disabled={!hasOutput}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Output
              </Button>
              <Button variant="ghost" onClick={handleDownload} disabled={!hasOutput}>
                <Download className="h-4 w-4 mr-2" />
                Download JSON
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
                id="json-upload"
              />
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Tree View" description="">
            <div className="space-y-2">
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={expandAll} className="flex-1 text-xs">
                  <Maximize2 className="h-3 w-3 mr-1" />
                  Expand All
                </Button>
                <Button variant="ghost" size="sm" onClick={collapseAll} className="flex-1 text-xs">
                  <Minimize className="h-3 w-3 mr-1" />
                  Collapse All
                </Button>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search keys/values..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {searchQuery && (
                <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="w-full text-xs text-red-600">
                  <X className="h-3 w-3 mr-1" />
                  Clear Search
                </Button>
              )}
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Input JSON"
        metrics={metrics}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
              id="json-upload-main"
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('json-upload-main')?.click()}>
              <FileText className="h-3 w-3 mr-1" />
              Load File
            </Button>
          </div>
        }
        emptyState={
          <>
            <Braces className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Paste JSON here or load a file</p>
            <p className="text-sm mt-1">Auto-formats as you type</p>
          </>
        }
      >
        <textarea
          value={input}
          onChange={handleInputChange}
          placeholder='{"example": "Paste your JSON here..."}'
          className="w-full min-h-[300px] px-4 py-3 text-sm font-mono text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y outline-none"
          spellCheck={false}
        />
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2" role="alert">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </WorkspacePreview>

      <WorkspacePreview
        title={minify ? 'Minified Output' : 'Formatted Output'}
        metrics={[
          { label: 'Size', value: `${(output.length / 1024).toFixed(2)} KB`, icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Lines', value: output.split('\n').length.toString(), icon: <FileText className="h-5 w-5 text-blue-500" /> },
          { label: 'Status', value: error ? 'Invalid' : 'Valid JSON', icon: error ? <AlertCircle className="h-5 w-5 text-red-500" /> : <CheckCircle className="h-5 w-5 text-green-500" /> },
          { label: 'Mode', value: minify ? 'Minified' : 'Beautified', icon: minify ? <Minimize className="h-5 w-5 text-orange-500" /> : <Braces className="h-5 w-5 text-indigo-500" /> },
        ]}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!hasOutput}>
              <Copy className="h-3 w-3 mr-1" />
              Copy
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownload} disabled={!hasOutput}>
              <Download className="h-3 w-3 mr-1" />
              Download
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
        {buildTree ? (
          <div className="font-mono text-sm max-h-[500px] overflow-auto p-2">
            {renderTree(buildTree)}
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
            {jsonFormatterT.features.map((feature, index) => (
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
            {jsonFormatterT.useCases.map((useCase, index) => (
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
            {jsonFormatterT.faq.map((faq, index) => (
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