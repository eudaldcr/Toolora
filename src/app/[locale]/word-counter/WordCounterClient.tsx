'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface WordCounterTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface WordCounterClientProps {
  locale: string;
}

export default function WordCounterClient({ locale }: WordCounterClientProps) {
  const t = useTranslations('wordCounter');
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

  // Build translation object - next-intl v4: call t() for each key
  const wordCounterT: WordCounterTranslations = {
    title: t('title'),
    subtitle: t('subtitle'),
    description: t('description'),
    features: [
      t('features.0'),
      t('features.1'),
      t('features.2'),
      t('features.3'),
      t('features.4'),
      t('features.5'),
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
    ],
  };

  const [text, setText] = useState('');
  const [fileText, setFileText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setErrors([]);
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    if (!file.name.match(/\.(txt|md|json|csv|html?|xml|js|ts|jsx|tsx|py|java|cpp|c|h|css|scss|less)$/i)) {
      setErrors(['Unsupported file type. Please use text-based files.']);
      return;
    }
    try {
      const content = await file.text();
      setFileText(content);
      setText(content);
      setErrors([]);
    } catch {
      setErrors(['Failed to read file']);
    }
    if (e.target) e.target.value = '';
  }, []);

  const handleClear = useCallback(() => {
    setText('');
    setFileText('');
    setErrors([]);
  }, []);

  const handleCopy = useCallback(async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setErrors(['Failed to copy to clipboard']);
    }
  }, [text]);

  const handleDownload = useCallback(() => {
    if (!text.trim()) return;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `text-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [text]);

  const stats = useMemo(() => {
    if (!text.trim()) {
      return { words: 0, chars: 0, charsNoSpace: 0, lines: 0, paragraphs: 0, sentences: 0, readingTime: 0, speakingTime: 0 };
    }
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const lines = text.split('\n').length;
    const paragraphs = text.trim().split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    const readingTime = Math.ceil(words / 200);
    const speakingTime = Math.ceil(words / 130);
    return { words, chars, charsNoSpace, lines, paragraphs, sentences, readingTime, speakingTime };
  }, [text]);

  const hasContent = (text || fileText).trim().length > 0;

  const metrics: MetricItem[] = [
    { label: 'Words', value: stats.words.toLocaleString(), icon: <FileText className="h-5 w-5 text-indigo-500" /> },
    { label: 'Characters', value: stats.chars.toLocaleString(), icon: <FileText className="h-5 w-5 text-blue-500" /> },
    { label: 'No Spaces', value: stats.charsNoSpace.toLocaleString(), icon: <FileText className="h-5 w-5 text-cyan-500" /> },
    { label: 'Lines', value: stats.lines.toLocaleString(), icon: <FileText className="h-5 w-5 text-gray-500" /> },
  ];

  const moreMetrics: MetricItem[] = [
    { label: 'Paragraphs', value: stats.paragraphs.toLocaleString(), icon: <FileText className="h-5 w-5 text-green-500" /> },
    { label: 'Sentences', value: stats.sentences.toLocaleString(), icon: <FileText className="h-5 w-5 text-purple-500" /> },
    { label: 'Read Time', value: `${stats.readingTime} min`, icon: <FileText className="h-5 w-5 text-orange-500" /> },
    { label: 'Speak Time', value: `${stats.speakingTime} min`, icon: <FileText className="h-5 w-5 text-pink-500" /> },
  ];

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'Text Tools', href: `/${locale}/tools/text` },
    { label: wordCounterT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={wordCounterT.title}
      subtitle={wordCounterT.subtitle}
      breadcrumbs={breadcrumbs}
      locale={locale}
      showPrivacyNotice={true}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Input Options" description="">
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Or upload a text file</span>
                <input
                  type="file"
                  accept=".txt,.md,.json,.csv,.html,.htm,.xml,.js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.h,.css,.scss,.less"
                  onChange={handleFileChange}
                  className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </label>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={handleClear} disabled={!hasContent}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear
                </Button>
                <Button variant="ghost" onClick={handleCopy} disabled={!text.trim()}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy Text
                </Button>
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Quick Stats" description="">
            <div className="space-y-2">
              {[
                ['Words', stats.words],
                ['Characters', stats.chars],
                ['Characters (no spaces)', stats.charsNoSpace],
                ['Lines', stats.lines],
                ['Paragraphs', stats.paragraphs],
                ['Sentences', stats.sentences],
                ['Reading Time', `${stats.readingTime} min`],
                ['Speaking Time', `${stats.speakingTime} min`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900">{typeof value === 'number' ? value.toLocaleString() : value}</span>
                </div>
              ))}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="About" description="">
            <div className="text-sm text-gray-600 space-y-2">
              <p>Counts words, characters, lines, paragraphs, and sentences.</p>
              <p>Reading time: ~200 words/minute</p>
              <p>Speaking time: ~130 words/minute</p>
              <p className="text-xs text-gray-400">All processing happens locally in your browser.</p>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Text Input"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".txt,.md,.json,.csv,.html,.htm,.xml,.js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.h,.css,.scss,.less"
              onChange={handleFileChange}
              className="hidden"
              id="word-counter-upload"
            />
            <Button variant="outline" size="sm" onClick={() => document.getElementById('word-counter-upload')?.click()}>
              <FileText className="h-3 w-3 mr-1" />
              Load File
            </Button>
          </div>
        }
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Type or paste text here, or load a file</p>
            <p className="text-sm mt-1">Real-time word and character counting</p>
          </>
        }
      >
        <textarea
          value={text}
          onChange={handleTextChange}
          placeholder="Start typing or paste your text here..."
          className="w-full min-h-[300px] px-4 py-3 text-base font-mono text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y outline-none"
          spellCheck={false}
        />
        {errors.length > 0 && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}
      </WorkspacePreview>

      <WorkspacePreview
        title="Detailed Statistics"
        commonTranslations={commonTranslations}
        metrics={moreMetrics}
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Enter text to see detailed statistics</p>
          </>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Words', value: stats.words, color: 'indigo' },
            { label: 'Characters', value: stats.chars, color: 'blue' },
            { label: 'No Spaces', value: stats.charsNoSpace, color: 'cyan' },
            { label: 'Lines', value: stats.lines, color: 'gray' },
            { label: 'Paragraphs', value: stats.paragraphs, color: 'green' },
            { label: 'Sentences', value: stats.sentences, color: 'purple' },
            { label: 'Reading Time', value: `${stats.readingTime} min`, color: 'orange' },
            { label: 'Speaking Time', value: `${stats.speakingTime} min`, color: 'pink' },
          ].map(item => (
            <div key={item.label} className={`p-4 rounded-xl bg-${item.color}-50 border border-${item.color}-100`}>
              <p className="text-sm text-${item.color}-600 font-medium">{item.label}</p>
              <p className="text-2xl font-bold text-${item.color}-900 mt-1">{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</p>
            </div>
          ))}
        </div>
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {wordCounterT.features.map((feature, index) => (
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
            {wordCounterT.useCases.map((useCase, index) => (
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
            {wordCounterT.faq.map((faq, index) => (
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