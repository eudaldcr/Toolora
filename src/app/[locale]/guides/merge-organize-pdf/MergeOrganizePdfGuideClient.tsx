'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FilePlus, Shield, Lock, Download, Zap, ExternalLink, ChevronRight, ArrowRight, CheckCircle, FileText, Layers, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface MergeOrganizePdfGuideClientProps {
  locale: string;
}

export function MergeOrganizePdfGuideClient({ locale }: MergeOrganizePdfGuideClientProps) {
  const t = useTranslations('guides.pdfMergeOrganize');
  const guidesCommon = useTranslations('guides');
  const common = useTranslations('common');

  const mergerSteps = [
    { number: 1, title: t('step_m1_title'), desc: t('step_m1_desc'), icon: <FilePlus className="h-5 w-5" /> },
    { number: 2, title: t('step_m2_title'), desc: t('step_m2_desc'), icon: <Layers className="h-5 w-5" /> },
    { number: 3, title: t('step_m3_title'), desc: t('step_m3_desc'), icon: <Zap className="h-5 w-5" /> },
    { number: 4, title: t('step_m4_title'), desc: t('step_m4_desc'), icon: <Download className="h-5 w-5" /> },
  ];

  const organizerSteps = [
    { number: 1, title: t('step_o1_title'), desc: t('step_o1_desc'), icon: <FileText className="h-5 w-5" /> },
    { number: 2, title: t('step_o2_title'), desc: t('step_o2_desc'), icon: <Layers className="h-5 w-5" /> },
    { number: 3, title: t('step_o3_title'), desc: t('step_o3_desc'), icon: <Scissors className="h-5 w-5" /> },
    { number: 4, title: t('step_o4_title'), desc: t('step_o4_desc'), icon: <Download className="h-5 w-5" /> },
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
            <FilePlus className="h-4 w-4" />
            <span>100% Local · No Uploads · Free</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('h1')}</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('intro')}</p>
        </header>

        <div className="prose prose-indigo max-w-none">
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FilePlus className="h-6 w-6 text-indigo-600" />
              {t('h2_why')}
            </h2>
            <p className="text-gray-700 leading-relaxed">{t('p_why')}</p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Layers className="h-6 w-6 text-indigo-600" />
              {t('h2_tools')}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-6 border-indigo-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <FilePlus className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('tool_merger')}</h3>
                </div>
                <p className="text-gray-600">{t('tool_merger_desc')}</p>
              </Card>
              <Card className="p-6 border-indigo-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <Layers className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('tool_organizer')}</h3>
                </div>
                <p className="text-gray-600">{t('tool_organizer_desc')}</p>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FilePlus className="h-6 w-6 text-indigo-600" />
              {t('h2_steps_merger')}
            </h2>
            <div className="space-y-6">
              {mergerSteps.map((step) => (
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
              <Layers className="h-6 w-6 text-indigo-600" />
              {t('h2_steps_organizer')}
            </h2>
            <div className="space-y-6">
              {organizerSteps.map((step) => (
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
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-indigo-600" />
              {t('h2_conclusion')}
            </h2>
            <p className="text-gray-700 leading-relaxed">{t('p_conclusion')}</p>
          </section>
        </div>

        <div className="mt-12 p-8 bg-indigo-50 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Merge & organize your PDFs now</h2>
          <p className="text-gray-600 mb-6 max-w-xl mx-auto">
            Combine multiple PDFs or reorder pages without uploading your documents. Your files stay on your device.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href={`/${locale}/pdf-merger`}>
              <Button variant="primary" size="lg">
                <ExternalLink className="h-5 w-5 mr-2" />
                {t('tool_button_merger')}
              </Button>
            </Link>
            <Link href={`/${locale}/pdf-organizer`}>
              <Button variant="outline" size="lg">
                <ExternalLink className="h-5 w-5 mr-2" />
                {t('tool_button_organizer')}
              </Button>
            </Link>
          </div>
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