'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FileText, Image, FilePlus, ChevronRight, Shield, Lock, Download, Zap, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface Guide {
  slug: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  toolUrl: string;
  toolLabel: string;
  highlights: string[];
}

interface GuidesClientProps {
  locale: string;
}

export function GuidesClient({ locale }: GuidesClientProps) {
  const t = useTranslations('guides');

  const guides: Guide[] = [
    {
      slug: 'compress-pdf',
      title: t('pdfCompress.h1'),
      description: t('pdfCompress.intro'),
      icon: <FileText className="h-8 w-8 text-red-500" />,
      toolUrl: `/${locale}/pdf-compressor`,
      toolLabel: t('pdfCompress.tool_button'),
      highlights: [
        t('pdfCompress.h2_why'),
        t('pdfCompress.h2_steps'),
        t('pdfCompress.h2_tips'),
      ],
    },
    {
      slug: 'heic-to-jpg',
      title: t('heicToJpg.h1'),
      description: t('heicToJpg.intro'),
      icon: <Image className="h-8 w-8 text-blue-500" />,
      toolUrl: `/${locale}/heic-to-jpg`,
      toolLabel: t('heicToJpg.tool_button'),
      highlights: [
        t('heicToJpg.h2_why'),
        t('heicToJpg.h2_steps'),
        t('heicToJpg.h2_tips'),
      ],
    },
    {
      slug: 'merge-organize-pdf',
      title: t('pdfMergeOrganize.h1'),
      description: t('pdfMergeOrganize.intro'),
      icon: <FilePlus className="h-8 w-8 text-indigo-500" />,
      toolUrl: `/${locale}/pdf-merger`,
      toolLabel: t('pdfMergeOrganize.tool_button_merger'),
      highlights: [
        t('pdfMergeOrganize.h2_why'),
        t('pdfMergeOrganize.h2_tools'),
        t('pdfMergeOrganize.h2_steps_merger'),
        t('pdfMergeOrganize.h2_steps_organizer'),
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href={`/${locale}`} className="text-xl font-bold text-gray-900">ZeroUp</Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href={`/${locale}/tools`} className="text-sm font-medium text-gray-600 hover:text-gray-900">Tools</Link>
              <Link href={`/${locale}/guides`} className="text-sm font-medium text-indigo-600">Guides</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-12 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{t('title')}</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">{t('subtitle')}</p>
        </section>

        <div className="grid gap-6 md:grid-cols-3">
          {guides.map((guide) => (
            <article key={guide.slug} className="group">
              <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-1">
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center">
                      {guide.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {guide.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-6">{guide.description}</p>

                  <div className="space-y-3 mb-6">
                    {guide.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-center gap-3 text-sm text-gray-700">
                        <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium text-xs">
                          {index + 1}
                        </span>
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <Link
                      href={`/${locale}/guides/${guide.slug}`}
                      className="flex-1 text-center"
                    >
                      <Button variant="outline" className="w-full">
                        {t('readGuide')}
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                    <Link href={guide.toolUrl} className="flex-1 text-center">
                      <Button variant="primary" className="w-full">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        {guide.toolLabel}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </article>
          ))}
        </div>

        <section className="mt-16 p-8 bg-indigo-50 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Ready to try ZeroUp?</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            All tools are 100% free, run locally in your browser, and require no registration. Your files never leave your device.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href={`/${locale}/pdf-compressor`}>
              <Button variant="primary" size="lg">
                <Shield className="h-5 w-5 mr-2" />
                Compress PDF
              </Button>
            </Link>
            <Link href={`/${locale}/heic-to-jpg`}>
              <Button variant="outline" size="lg">
                <Image className="h-5 w-5 mr-2" />
                HEIC to JPG
              </Button>
            </Link>
            <Link href={`/${locale}/pdf-merger`}>
              <Button variant="outline" size="lg">
                <FilePlus className="h-5 w-5 mr-2" />
                Merge PDFs
              </Button>
            </Link>
            <Link href={`/${locale}/tools`}>
              <Button variant="ghost" size="lg">
                View All Tools
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          © 2025 ZeroUp. All tools run locally in your browser — no uploads, no tracking.
        </div>
      </footer>
    </div>
  );
}