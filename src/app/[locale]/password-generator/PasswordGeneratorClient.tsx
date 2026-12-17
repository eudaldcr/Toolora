'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X, Key, Shield, RefreshCw, Minus, Plus, Eye, EyeOff } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface PasswordGeneratorTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  excludeAmbiguous: boolean;
}

const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const SIMILAR_CHARS = 'il1Lo0O';
const AMBIGUOUS_CHARS = '{}[]()/\'"`~,;:.<>';

interface PasswordGeneratorClientProps {
  locale: string;
}

export default function PasswordGeneratorClient({ locale }: PasswordGeneratorClientProps) {
  const t = useTranslations('passwordGenerator');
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
  const passwordGeneratorT: PasswordGeneratorTranslations = {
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
      { question: t('faq.2.question'), answer: t('faq.2.answer') },
    ],
  };

  const [passwords, setPasswords] = useState<string[]>([]);
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeSimilar: true,
    excludeAmbiguous: false,
  });
  const [count, setCount] = useState(5);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [showPasswords, setShowPasswords] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generatePassword = useCallback((opts: PasswordOptions): string => {
    let charset = '';
    if (opts.uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (opts.lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (opts.numbers) charset += '0123456789';
    if (opts.symbols) charset += SYMBOLS;

    if (opts.excludeSimilar) {
      charset = charset.split('').filter(c => !SIMILAR_CHARS.includes(c)).join('');
    }
    if (opts.excludeAmbiguous) {
      charset = charset.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
    }

    if (!charset) return '';

    const array = new Uint32Array(opts.length);
    crypto.getRandomValues(array);

    return Array.from(array, x => charset[x % charset.length]).join('');
  }, []);

  const generatePasswords = useCallback(async () => {
    if (!options.uppercase && !options.lowercase && !options.numbers && !options.symbols) {
      setErrors(['Please select at least one character type']);
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setErrors([]);
    setCopiedIndex(null);

    const newPasswords: string[] = [];
    for (let i = 0; i < count; i++) {
      await new Promise(resolve => setTimeout(resolve, 10));
      newPasswords.push(generatePassword(options));
      setProgress(Math.round(((i + 1) / count) * 100));
    }

    setPasswords(newPasswords);
    setIsProcessing(false);
  }, [options, count, generatePassword]);

  const handleOptionChange = useCallback((key: keyof PasswordOptions, value: boolean | number) => {
    setOptions(prev => ({ ...prev, [key]: value }));
    setPasswords([]);
    setCopiedIndex(null);
  }, []);

  const handleCountChange = useCallback((value: number) => {
    setCount(Math.max(1, Math.min(50, value)));
    setPasswords([]);
  }, []);

  const handleCopy = useCallback(async (pwd: string, index: number) => {
    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      setErrors(['Failed to copy to clipboard']);
    }
  }, []);

  const handleDownload = useCallback(() => {
    if (passwords.length === 0) return;
    const content = passwords.map((pwd, i) => `${i + 1}. ${pwd}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passwords-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [passwords]);

  const handleClear = useCallback(() => {
    setPasswords([]);
    setCopiedIndex(null);
  }, []);

  const getEntropy = useMemo(() => {
    let charsetSize = 0;
    if (options.uppercase) charsetSize += 26;
    if (options.lowercase) charsetSize += 26;
    if (options.numbers) charsetSize += 10;
    if (options.symbols) charsetSize += SYMBOLS.length;
    if (options.excludeSimilar) charsetSize -= SIMILAR_CHARS.length;
    if (options.excludeAmbiguous) charsetSize -= AMBIGUOUS_CHARS.length;
    return charsetSize > 0 ? Math.log2(Math.pow(charsetSize, options.length)) : 0;
  }, [options]);

  const getStrength = useMemo(() => {
    const entropy = getEntropy;
    if (entropy < 30) return { label: 'Very Weak', color: 'red', score: 1 };
    if (entropy < 60) return { label: 'Weak', color: 'orange', score: 2 };
    if (entropy < 90) return { label: 'Fair', color: 'yellow', score: 3 };
    if (entropy < 120) return { label: 'Strong', color: 'green', score: 4 };
    return { label: 'Very Strong', color: 'emerald', score: 5 };
  }, [getEntropy]);

  const metrics: MetricItem[] = [
    { label: 'Length', value: options.length.toString(), icon: <Key className="h-5 w-5 text-indigo-500" /> },
    { label: 'Entropy', value: `${getEntropy.toFixed(1)} bits`, icon: <Shield className="h-5 w-5 text-blue-500" /> },
    { label: 'Strength', value: getStrength.label, icon: <Shield className={`h-5 w-5 text-${getStrength.color}-500`} /> },
    { label: 'Count', value: passwords.length.toString(), icon: <FileText className="h-5 w-5 text-gray-500" /> },
  ];

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'Security Tools', href: `/${locale}/tools/security` },
    { label: passwordGeneratorT.title, current: true },
  ];

  return (
    <WorkspaceLayout
      title={passwordGeneratorT.title}
      subtitle={passwordGeneratorT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Character Options" description="">
            <div className="space-y-4">
              <div>
                <label className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">Length</span>
                  <span className="text-indigo-600 font-mono">{options.length}</span>
                </label>
                <input
                  type="range"
                  min="4"
                  max="128"
                  value={options.length}
                  onChange={(e) => handleOptionChange('length', Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>4</span>
                  <span>128</span>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { key: 'uppercase', label: 'Uppercase (A-Z)', example: 'ABCDEF' },
                  { key: 'lowercase', label: 'Lowercase (a-z)', example: 'abcdef' },
                  { key: 'numbers', label: 'Numbers (0-9)', example: '123456' },
                  { key: 'symbols', label: 'Symbols (!@#$...)', example: '!@#$%^' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={options[opt.key as keyof PasswordOptions] as boolean}
                      onChange={(e) => handleOptionChange(opt.key as keyof PasswordOptions, e.target.checked)}
                      className="h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700 flex-1">{opt.label}</span>
                    <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{opt.example}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-200">
                {[
                  { key: 'excludeSimilar', label: 'Exclude similar (il1Lo0O)', desc: 'Prevents confusion between similar characters' },
                  { key: 'excludeAmbiguous', label: 'Exclude ambiguous ({}[]()...)', desc: 'Removes characters that may cause issues' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={options[opt.key as keyof PasswordOptions] as boolean}
                      onChange={(e) => handleOptionChange(opt.key as keyof PasswordOptions, e.target.checked)}
                      className="mt-1 h-4 w-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Generation" description="">
            <div className="space-y-4">
              <div>
                <label className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">Number of passwords</span>
                  <span className="text-indigo-600 font-mono">{count}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={count}
                  onChange={(e) => handleCountChange(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div className="flex gap-2">
                <Button variant="primary" className="flex-1" onClick={generatePasswords} disabled={isProcessing}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isProcessing ? 'animate-spin' : ''}`} />
                  {isProcessing ? 'Generating...' : 'Generate'}
                </Button>
                <Button variant="outline" onClick={handleClear} disabled={passwords.length === 0}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {passwords.length > 0 && (
                <Button variant="ghost" className="w-full" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download All
                </Button>
              )}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Strength Meter" description="">
            <div className="space-y-3">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    getStrength.color === 'red' ? 'bg-red-500' :
                    getStrength.color === 'orange' ? 'bg-orange-500' :
                    getStrength.color === 'yellow' ? 'bg-yellow-500' :
                    getStrength.color === 'green' ? 'bg-green-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${(getStrength.score / 5) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Very Weak</span>
                <span className={`font-medium text-${getStrength.color}-600`}>{getStrength.label}</span>
                <span className="text-gray-500">Very Strong</span>
              </div>
              <div className="text-xs text-gray-500">
                <p>Entropy: {getEntropy.toFixed(1)} bits</p>
                <p>Charset size: {(() => {
                  let s = 0;
                  if (options.uppercase) s += 26;
                  if (options.lowercase) s += 26;
                  if (options.numbers) s += 10;
                  if (options.symbols) s += SYMBOLS.length;
                  if (options.excludeSimilar) s -= SIMILAR_CHARS.length;
                  if (options.excludeAmbiguous) s -= AMBIGUOUS_CHARS.length;
                  return s;
                })()}</p>
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Generated Passwords"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={generatePasswords} disabled={isProcessing}>
              <RefreshCw className={`h-3 w-3 mr-1 ${isProcessing ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          </div>
        }
        emptyState={
          <>
            <Key className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Configure options and click Generate</p>
            <p className="text-sm mt-1">Generated locally using crypto.getRandomValues()</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {isProcessing && (
          <ProcessingProgress
            isProcessing={isProcessing}
            progress={progress}
            label="Generating secure passwords..."
            processedCount={progress}
            totalCount={100}
            onCancel={() => {}}
            commonTranslations={commonTranslations}
          />
        )}

        {!isProcessing && passwords.length > 0 && (
          <div className="space-y-3" role="list" aria-label="Generated passwords">
            {passwords.map((pwd, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-4 bg-white border rounded-xl transition-all ${
                  copiedIndex === index ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:border-indigo-300'
                }`}
                role="listitem"
              >
                <span className="text-sm text-gray-400 font-mono w-6 text-right">{index + 1}.</span>
                <code className={`flex-1 font-mono text-base break-all ${showPasswords ? '' : 'font-mono'}`}>
                  {showPasswords ? pwd : '•'.repeat(pwd.length)}
                </code>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(pwd, index)}
                    aria-label={copiedIndex === index ? 'Copied!' : `Copy password ${index + 1}`}
                  >
                    {copiedIndex === index ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPasswords(!showPasswords)}
                    aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  >
                    {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isProcessing && passwords.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Key className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Click Generate to create secure passwords</p>
          </div>
        )}
      </WorkspacePreview>

      <WorkspacePreview
        title="Security Info"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Generated', value: 'Client-side only', icon: <Shield className="h-5 w-5 text-green-500" /> },
          { label: 'Randomness', value: 'crypto.getRandomValues()', icon: <Key className="h-5 w-5 text-blue-500" /> },
          { label: 'Storage', value: 'Never stored or sent', icon: <Shield className="h-5 w-5 text-purple-500" /> },
          { label: 'Transmission', value: 'No network requests', icon: <Key className="h-5 w-5 text-indigo-500" /> },
        ]}
        emptyState={
          <>
            <Shield className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>All generation happens in your browser</p>
          </>
        }
      >
        <div className="space-y-4 text-sm text-gray-700">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">How it works</h4>
            <ul className="space-y-1 list-disc list-inside">
              <li>Uses Web Crypto API (cryptographically secure)</li>
              <li>No passwords sent to any server</li>
              <li>Generated entirely in your browser</li>
              <li>Cleared when you leave the page</li>
            </ul>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-medium text-blue-900 mb-2">Best Practices</h4>
            <ul className="space-y-1 list-disc list-inside text-blue-800">
              <li>Use unique passwords for each account</li>
              <li>Store in a password manager</li>
              <li>Enable 2FA where available</li>
              <li>Minimum 16 characters recommended</li>
            </ul>
          </div>
        </div>
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {passwordGeneratorT.features.map((feature, index) => (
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
            {passwordGeneratorT.useCases.map((useCase, index) => (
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
            {passwordGeneratorT.faq.map((faq, index) => (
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