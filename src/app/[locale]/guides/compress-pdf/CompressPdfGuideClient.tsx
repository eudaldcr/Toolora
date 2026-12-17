'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FileText, Shield, Lock, Download, Zap, ExternalLink, ChevronRight, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface CompressPdfGuideClientProps {
  locale: string;
}

export function CompressPdfGuideClient({ locale }: CompressPdfGuideClientProps) {
  const t = useTranslations('guides.pdfCompress');
  const guidesCommon = useTranslations('guides');
  const common = useTranslations('common');

  const steps = [
    { number: 1, title: t('step1_title'), desc: t('step1_desc'), icon: <FileText className="h-5 w-5" /> },
    { number: 2, title: t('step2_title'), desc: t('step2_desc'), icon: <Shield className="h-5 w-5" /> },
    { number: 3, title: t('step3_title'), desc: t('step3_desc'), icon: <Zap className="h-5 w-5" /> },
    { number: 4, title: t('step4_title'), desc: t('step4_desc'), icon: <Lock className="h-5 w-5" /> },
    { number: 5, title: t('step5_title'), desc: t('step5_desc'), icon: <Download className="h-5 w-5" /> },
  ];

  const tips = [
    { title: t('tip1'), icon: <Shield className="h-5 w-5 text-green-500" /> },
    { title: t('tip2'), icon: <Zap className="h-5 w-5 text-orange-500" /> },
    { title: t('tip3'), icon: <Lock className="h-5 w-5 text-blue-500" /> },
  ];

  return (
    <article className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href={`/${locale}`} className="text-xl font-bold text-gray-900">ZeroUp</Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href={`/${locale}/tools`} className="text-sm font-medium text-gray-600 hover:text-gray-900">Tools</Link>
              <Link href={`/${locale}/guides`} className="text-sm font-medium text-indigo-600">Guides</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-8" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-gray-500">
            <li><Link href={`/${locale}`} className="hover:text-gray-900">Home</Link></li>
            <li className="flex items-center gap-2"><ChevronRight className="h-4 w-4" /><Link href={`/${locale}/guides`} className="hover:text-gray-900">{guidesCommon('readGuide')}</Link></li>
            <li className="flex items-center gap-2"><ChevronRight className="h-4 w-4" /><span className="text-gray-900 font-medium">{t('h1')}</span></li>
          </ol>
        </nav>

        <header className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-4">
            <Shield className="h-4 w-4" />
            <span>100% Local · No Uploads · Free</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('h1')}</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('intro')}</p>
        </header>

        <div className="prose prose-indigo max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-indigo-600" />
              {t('h2_why')}
            </h2>
            <p className="text-gray-700 leading-relaxed">{t('p_why')}</p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="h-6 w-6 text-indigo-600" />
              {t('h2_steps')}
            </h2>
            <div className="space-y-6">
              {steps.map((step) => (
                <div key={step.number} className="flex gap-4 p-6 bg-white rounded-xl border border-gray-100">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
                    {step.number}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-indigo-600">{step.icon}</span>
                      <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                    </div>
                    <p className="text-gray-600">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Lock className="h-6 w-6 text-indigo-600" />
              {t('h2_tips')}
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {tips.map((tip, index) => (
                <Card key={index} className="p-6 hover:shadow-md transition-shadow">
                  <div className="mb-3">{tip.icon}</div>
                  <p className="text-gray-700">{tip.title}</p>
                </Card>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-indigo-600" />
              {t('h2_conclusion')}
            </h2>
            <p className="text-gray-700 leading-relaxed">{t('p_conclusion')}</p>
          </section>
        </div>

        <div className="mt-12 p-8 bg-indigo-50 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Compress your PDF now</h2>
          <p className="text-gray-600 mb-6 max-w-xl mx-auto">
            Reduce file size by up to 90% without uploading your documents. Your files stay on your device.
          </p>
          <Link href={`/${locale}/pdf-compressor`}>
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              <ExternalLink className="h-5 w-5 mr-2" />
              {t('tool_button')}
            </Button>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link href={`/${locale}/guides`} className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center justify-center gap-2">
            <ArrowRight className="h-4 w-4 rotate-180" />
            {guidesCommon('backToGuides')}
          </Link>
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-gray-500 text-sm">
          © 2025 ZeroUp. All tools run locally in your browser — no uploads, no tracking.
        </div>
      </footer>
    </article>
  );
}