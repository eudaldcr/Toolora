import { defineRouting } from 'next-intl/routing';
import { siteConfig } from '@/config';

export const routing = defineRouting({
  locales: siteConfig.locales,
  defaultLocale: siteConfig.defaultLocale,
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/tools': {
      en: '/tools',
      es: '/herramientas',
    },
    '/categories': {
      en: '/categories',
      es: '/categorias',
    },
    '/search': {
      en: '/search',
      es: '/buscar',
    },
    '/guides': {
      en: '/guides',
      es: '/guias',
    },
    '/guides/compress-pdf': {
      en: '/guides/compress-pdf',
      es: '/guias/comprimir-pdf',
    },
    '/guides/heic-to-jpg': {
      en: '/guides/heic-to-jpg',
      es: '/guias/heic-a-jpg',
    },
    '/guides/merge-organize-pdf': {
      en: '/guides/merge-organize-pdf',
      es: '/guias/unir-organizar-pdf',
    },
    '/image-studio': {
      en: '/image-studio',
      es: '/editor-imagenes',
    },
    '/image-compressor': {
      en: '/image-compressor',
      es: '/comprimir-imagenes',
    },
    '/image-to-webp': {
      en: '/image-to-webp',
      es: '/convertir-a-webp',
    },
    '/image-resizer': {
      en: '/image-resizer',
      es: '/redimensionar-imagenes',
    },
    '/bulk-image-converter': {
      en: '/bulk-image-converter',
      es: '/convertir-imagenes-masivo',
    },
    '/pdf-merger': {
      en: '/pdf-merger',
      es: '/combinar-pdf',
    },
    '/pdf-splitter': {
      en: '/pdf-splitter',
      es: '/dividir-pdf',
    },
    '/pdf-compressor': {
      en: '/pdf-compressor',
      es: '/comprimir-pdf',
    },
    '/images-to-pdf': {
      en: '/images-to-pdf',
      es: '/imagenes-a-pdf',
    },
    '/pdf-organizer': {
      en: '/pdf-organizer',
      es: '/organizar-pdf',
    },
    '/pdf-to-word': {
      en: '/pdf-to-word',
      es: '/pdf-a-word',
    },
    '/word-to-pdf': {
      en: '/word-to-pdf',
      es: '/word-a-pdf',
    },
    '/word-counter': {
      en: '/word-counter',
      es: '/contador-palabras',
    },
    '/json-formatter': {
      en: '/json-formatter',
      es: '/formatear-json',
    },
    '/qr-code-generator': {
      en: '/qr-code-generator',
      es: '/generador-qr',
    },
    '/password-generator': {
      en: '/password-generator',
      es: '/generador-contrasenas',
    },
    '/percentage-calculator': {
      en: '/percentage-calculator',
      es: '/calculadora-porcentajes',
    },
    '/heic-to-jpg': {
      en: '/heic-to-jpg',
      es: '/heic-a-jpg',
    },
    '/video-to-link': {
      en: '/video-to-link',
      es: '/video-a-enlace',
    },
    '/video-to-mp3': {
      en: '/video-to-mp3',
      es: '/video-a-mp3',
    },
    '/image-ocr': {
      en: '/image-ocr',
      es: '/imagen-ocr',
    },
    '/about': {
      en: '/about',
      es: '/acerca-de',
    },
    '/contact': {
      en: '/contact',
      es: '/contacto',
    },
    '/privacy': {
      en: '/privacy',
      es: '/privacidad',
    },
    '/cookies': {
      en: '/cookies',
      es: '/cookies',
    },
    '/terms': {
      en: '/terms',
      es: '/terminos',
    },
    '/blog': {
      en: '/blog',
      es: '/blog',
    },
    '/help': {
      en: '/help',
      es: '/ayuda',
    },
    '/tools/image': {
      en: '/tools/image',
      es: '/herramientas/imagen',
    },
    '/tools/pdf': {
      en: '/tools/pdf',
      es: '/herramientas/pdf',
    },
    '/tools/text': {
      en: '/tools/text',
      es: '/herramientas/texto',
    },
    '/tools/developer': {
      en: '/tools/developer',
      es: '/herramientas/desarrollador',
    },
    '/tools/calculators': {
      en: '/tools/calculators',
      es: '/herramientas/calculadoras',
    },
    '/tools/productivity': {
      en: '/tools/productivity',
      es: '/herramientas/productividad',
    },
    '/tools/video': {
      en: '/tools/video',
      es: '/herramientas/video',
    },
    '/tools/ocr': {
      en: '/tools/ocr',
      es: '/herramientas/ocr',
    },
  },
});

export type Locale = (typeof siteConfig.locales)[number];