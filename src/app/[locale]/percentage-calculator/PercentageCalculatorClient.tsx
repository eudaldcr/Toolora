'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Download, Copy, Trash2, FileText, ChevronDown, ChevronUp, ChevronRight, CheckCircle, AlertCircle, Loader2, X, Calculator, Percent, ArrowUpRight, ArrowDownRight, Minus, Plus, Target } from 'lucide-react';
import { WorkspaceLayout, WorkspaceSidebar, WorkspacePreview, ProcessingProgress, MetricItem } from '@/components/tools/WorkspaceLayout';
import { CommonTranslations } from '@/components/tools/WorkspaceLayout';

interface PercentageCalculatorTranslations {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  useCases: string[];
  faq: Array<{ question: string; answer: string }>;
}

type CalculationType =
  | 'percentage-of'
  | 'percentage-change'
  | 'what-percentage'
  | 'increase-by'
  | 'decrease-by'
  | 'original-value'
  | 'reverse-percentage';

const CALCULATION_TYPES: { type: CalculationType; label: string; description: string; icon: React.ReactNode; inputs: string[] }[] = [
  {
    type: 'percentage-of',
    label: 'X% of Y',
    description: 'What is 20% of 150?',
    icon: <Percent className="h-5 w-5" />,
    inputs: ['percentage', 'value'],
  },
  {
    type: 'percentage-change',
    label: 'Percentage Change',
    description: 'From 100 to 150 = +50%',
    icon: <ArrowUpRight className="h-5 w-5" />,
    inputs: ['from', 'to'],
  },
  {
    type: 'what-percentage',
    label: 'X is what % of Y?',
    description: '30 is what % of 150? = 20%',
    icon: <Target className="h-5 w-5" />,
    inputs: ['part', 'whole'],
  },
  {
    type: 'increase-by',
    label: 'Increase by %',
    description: '100 increased by 20% = 120',
    icon: <Plus className="h-5 w-5" />,
    inputs: ['value', 'percentage'],
  },
  {
    type: 'decrease-by',
    label: 'Decrease by %',
    description: '100 decreased by 20% = 80',
    icon: <Minus className="h-5 w-5" />,
    inputs: ['value', 'percentage'],
  },
  {
    type: 'original-value',
    label: 'Original Value',
    description: '120 is 20% more than what? = 100',
    icon: <ArrowDownRight className="h-5 w-5" />,
    inputs: ['result', 'percentage'],
  },
  {
    type: 'reverse-percentage',
    label: 'Reverse Percentage',
    description: 'After 20% discount, price is 80. Original? = 100',
    icon: <Calculator className="h-5 w-5" />,
    inputs: ['result', 'percentage'],
  },
];

interface PercentageCalculatorClientProps {
  locale: string;
}

export default function PercentageCalculatorClient({ locale }: PercentageCalculatorClientProps) {
  const t = useTranslations('percentageCalculator');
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
  const percentageCalculatorT: PercentageCalculatorTranslations = {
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

  const [calcType, setCalcType] = useState<CalculationType>('percentage-of');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, number | string>>({});
  const [history, setHistory] = useState<{ type: CalculationType; inputs: Record<string, string>; results: Record<string, number | string>; timestamp: number }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const calculate = useCallback(() => {
    const newErrors: string[] = [];
    const newResults: Record<string, number | string> = {};

    try {
      switch (calcType) {
        case 'percentage-of': {
          const percentage = parseFloat(inputs.percentage || '0');
          const value = parseFloat(inputs.value || '0');
          if (isNaN(percentage) || isNaN(value)) throw new Error('Enter valid numbers');
          newResults.result = (percentage / 100) * value;
          newResults.formula = `${percentage}% × ${value} = ${newResults.result}`;
          break;
        }
        case 'percentage-change': {
          const from = parseFloat(inputs.from || '0');
          const to = parseFloat(inputs.to || '0');
          if (isNaN(from) || isNaN(to)) throw new Error('Enter valid numbers');
          if (from === 0) throw new Error('Initial value cannot be zero');
          const change = ((to - from) / Math.abs(from)) * 100;
          newResults.change = change;
          newResults.difference = to - from;
          newResults.formula = `(${to} - ${from}) / |${from}| × 100 = ${change.toFixed(2)}%`;
          break;
        }
        case 'what-percentage': {
          const part = parseFloat(inputs.part || '0');
          const whole = parseFloat(inputs.whole || '0');
          if (isNaN(part) || isNaN(whole)) throw new Error('Enter valid numbers');
          if (whole === 0) throw new Error('Whole cannot be zero');
          const percentage = (part / whole) * 100;
          newResults.percentage = percentage;
          newResults.formula = `${part} / ${whole} × 100 = ${percentage.toFixed(2)}%`;
          break;
        }
        case 'increase-by': {
          const value = parseFloat(inputs.value || '0');
          const percentage = parseFloat(inputs.percentage || '0');
          if (isNaN(value) || isNaN(percentage)) throw new Error('Enter valid numbers');
          const result = value * (1 + percentage / 100);
          newResults.result = result;
          newResults.increase = result - value;
          newResults.formula = `${value} × (1 + ${percentage}%) = ${result.toFixed(2)}`;
          break;
        }
        case 'decrease-by': {
          const value = parseFloat(inputs.value || '0');
          const percentage = parseFloat(inputs.percentage || '0');
          if (isNaN(value) || isNaN(percentage)) throw new Error('Enter valid numbers');
          const result = value * (1 - percentage / 100);
          newResults.result = result;
          newResults.decrease = value - result;
          newResults.formula = `${value} × (1 - ${percentage}%) = ${result.toFixed(2)}`;
          break;
        }
        case 'original-value': {
          const result = parseFloat(inputs.result || '0');
          const percentage = parseFloat(inputs.percentage || '0');
          if (isNaN(result) || isNaN(percentage)) throw new Error('Enter valid numbers');
          if (percentage === -100) throw new Error('Percentage cannot be -100%');
          const original = result / (1 + percentage / 100);
          newResults.original = original;
          newResults.difference = result - original;
          newResults.formula = `${result} / (1 + ${percentage}%) = ${original.toFixed(2)}`;
          break;
        }
        case 'reverse-percentage': {
          const result = parseFloat(inputs.result || '0');
          const percentage = parseFloat(inputs.percentage || '0');
          if (isNaN(result) || isNaN(percentage)) throw new Error('Enter valid numbers');
          if (percentage === 100) throw new Error('Percentage cannot be 100%');
          const original = result / (1 - percentage / 100);
          newResults.original = original;
          newResults.discount = original - result;
          newResults.formula = `${result} / (1 - ${percentage}%) = ${original.toFixed(2)}`;
          break;
        }
      }

      setResults(newResults);
      setErrors([]);

      // Add to history
      setHistory(prev => [
        { type: calcType, inputs: { ...inputs }, results: { ...newResults }, timestamp: Date.now() },
        ...prev.slice(0, 9),
      ]);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Calculation error']);
      setResults({});
    }
  }, [calcType, inputs]);

  const handleInputChange = useCallback((key: string, value: string) => {
    setInputs(prev => ({ ...prev, [key]: value }));
    setErrors([]);
  }, []);

  const handleClear = useCallback(() => {
    setInputs({});
    setResults({});
    setErrors([]);
  }, []);

  const handleHistoryClear = useCallback(() => {
    setHistory([]);
  }, []);

  const currentCalc = CALCULATION_TYPES.find(c => c.type === calcType);

  const metrics: MetricItem[] = [
    { label: 'Type', value: currentCalc?.label || '—', icon: <Calculator className="h-5 w-5 text-indigo-500" /> },
    { label: 'Status', value: Object.keys(results).length > 0 ? 'Calculated' : 'Ready', icon: Object.keys(results).length > 0 ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Calculator className="h-5 w-5 text-gray-400" /> },
    { label: 'History', value: history.length.toString(), icon: <FileText className="h-5 w-5 text-blue-500" /> },
    { label: 'Precision', value: '2 decimals', icon: <Target className="h-5 w-5 text-purple-500" /> },
  ];

  const renderInputField = (name: string, label: string, placeholder: string, type: 'number' | 'text' = 'number') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={inputs[name] || ''}
        onChange={(e) => handleInputChange(name, e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        step="any"
      />
    </div>
  );

  const breadcrumbs = [
    { label: common('tools'), href: `/${locale}/tools` },
    { label: 'Calculator Tools', href: `/${locale}/tools/calculator` },
    { label: percentageCalculatorT.title, current: true },
  ];

  // Auto-calculate when inputs change
  const hasInputs = Object.values(inputs).some(v => v.trim() !== '');
  if (hasInputs && !isProcessing) {
    setTimeout(calculate, 100);
  }

  return (
    <WorkspaceLayout
      title={percentageCalculatorT.title}
      subtitle={percentageCalculatorT.subtitle}
      breadcrumbs={breadcrumbs}
      showPrivacyNotice={true}
      locale={locale}
      commonTranslations={commonTranslations}
      sidebar={
        <>
          <WorkspaceSidebar title="Calculation Type" description="">
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {CALCULATION_TYPES.map(type => (
                <label
                  key={type.type}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border-2 ${
                    calcType === type.type
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-transparent hover:border-gray-200'
                  }`}
                  onClick={() => { setCalcType(type.type); setInputs({}); setResults({}); }}
                >
                  <input
                    type="radio"
                    name="calc-type"
                    value={type.type}
                    checked={calcType === type.type}
                    onChange={() => { setCalcType(type.type); setInputs({}); setResults({}); }}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    {type.icon}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-medium text-gray-900 truncate">{type.label}</p>
                    <p className="text-xs text-gray-500 truncate">{type.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Inputs" description="">
            <div className="space-y-4">
              {currentCalc?.inputs.map(inputName => (
                <div key={inputName}>
                  {renderInputField(
                    inputName,
                    inputName.charAt(0).toUpperCase() + inputName.slice(1).replace(/([A-Z])/g, ' $1'),
                    `Enter ${inputName}...`
                  )}
                </div>
              ))}

              {Object.keys(results).length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <Button variant="outline" onClick={handleClear} className="w-full">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Inputs
                  </Button>
                </div>
              )}
            </div>
          </WorkspaceSidebar>

          <WorkspaceSidebar title="Quick Reference" description="">
            <div className="space-y-3 text-sm text-gray-600">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium text-gray-900 mb-1">Formulas</p>
                <ul className="space-y-1 text-xs">
                  <li>X% of Y = (X/100) × Y</li>
                  <li>% Change = (New - Old) / |Old| × 100</li>
                  <li>X is % of Y = (X/Y) × 100</li>
                  <li>Increase = Value × (1 + %/100)</li>
                  <li>Decrease = Value × (1 - %/100)</li>
                  <li>Original = Result / (1 ± %/100)</li>
                </ul>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="font-medium text-blue-900 mb-1">Tips</p>
                <ul className="space-y-1 text-xs text-blue-800">
                  <li>Use negative percentages for decreases</li>
                  <li>Percentage change uses absolute original</li>
                  <li>Results rounded to 2 decimal places</li>
                  <li>History saves last 10 calculations</li>
                </ul>
              </div>
            </div>
          </WorkspaceSidebar>
        </>
      }
    >
      <WorkspacePreview
        title="Calculator"
        metrics={metrics}
        commonTranslations={commonTranslations}
        toolbar={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {currentCalc?.label}
            </Badge>
          </div>
        }
        emptyState={
          <>
            <Calculator className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Select a calculation type and enter values</p>
            <p className="text-sm mt-1">Results update instantly</p>
          </>
        }
      >
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
            {errors.join(', ')}
          </div>
        )}

        {Object.keys(results).length > 0 && (
          <div className="space-y-4">
            {Object.entries(results).map(([key, value]) => (
              <div key={key} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}</p>
                    <p className="text-2xl font-bold text-gray-900 font-mono">
                      {typeof value === 'number' ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : value}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(String(value))}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            {results.formula && (
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                <p className="text-sm text-indigo-700 font-medium mb-1">Formula</p>
                <p className="text-sm font-mono text-indigo-900 bg-white px-3 py-2 rounded border border-indigo-200">
                  {results.formula}
                </p>
              </div>
            )}
          </div>
        )}

        {Object.keys(results).length === 0 && !hasInputs && (
          <div className="text-center py-8 text-gray-500">
            <Calculator className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>Enter values above to see results</p>
          </div>
        )}
      </WorkspacePreview>

      <WorkspacePreview
        title="Calculation History"
        commonTranslations={commonTranslations}
        metrics={[
          { label: 'Calculations', value: history.length.toString(), icon: <FileText className="h-5 w-5 text-gray-500" /> },
          { label: 'Session', value: 'This browser', icon: <Calculator className="h-5 w-5 text-blue-500" /> },
          { label: 'Storage', value: 'Memory only', icon: <Target className="h-5 w-5 text-green-500" /> },
          { label: 'Privacy', value: '100% local', icon: <CheckCircle className="h-5 w-5 text-indigo-500" /> },
        ]}
        toolbar={
          history.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={handleHistoryClear}>
              <Trash2 className="h-3 w-3 mr-1" />
              Clear History
            </Button>
          ) : null
        }
        emptyState={
          <>
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>No calculations yet</p>
            <p className="text-sm mt-1">Results will appear here automatically</p>
          </>
        }
      >
        {history.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.map((item, index) => (
              <div key={index} className="p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" size="sm">{CALCULATION_TYPES.find(c => c.type === item.type)?.label}</Badge>
                      <span className="text-xs text-gray-400">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-mono">
                      {Object.entries(item.inputs).map(([k, v]) => `${k}: ${v}`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-medium text-gray-900">
                      {typeof item.results.result === 'number'
                        ? item.results.result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : typeof item.results.change === 'number'
                        ? `${item.results.change.toFixed(2)}%`
                        : typeof item.results.percentage === 'number'
                        ? `${item.results.percentage.toFixed(2)}%`
                        : typeof item.results.original === 'number'
                        ? item.results.original.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : '—'}
                    </p>
                    <Button variant="ghost" size="sm" onClick={() => {
                      setInputs(item.inputs);
                      setCalcType(item.type);
                      setResults(item.results);
                    }}>
                      <ArrowDownRight className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p>History will appear here</p>
          </div>
        )}
      </WorkspacePreview>

      <div className="mt-12 space-y-8 border-t border-gray-200 pt-8">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Features</h2>
          <ul className="space-y-3">
            {percentageCalculatorT.features.map((feature, index) => (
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
            {percentageCalculatorT.useCases.map((useCase, index) => (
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
            {percentageCalculatorT.faq.map((faq, index) => (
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