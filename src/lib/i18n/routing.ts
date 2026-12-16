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
    '/pdf-to-word': {
      en: '/pdf-to-word',
      es: '/pdf-a-word',
    },
    '/word-to-pdf': {
      en: '/word-to-pdf',
      es: '/word-a-pdf',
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
  },
});

export type Locale = (typeof siteConfig.locales)[number];