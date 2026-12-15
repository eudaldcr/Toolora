'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ImageStudioClient } from './ImageStudioClient';

export default function ImageStudioPage() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const t = useTranslations('imageStudio');
  const common = useTranslations('common');

  return (
    <ImageStudioClient locale={locale} />
  );
}