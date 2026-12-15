import { getRequestConfig } from 'next-intl/server';
import { siteConfig } from '../src/config';

export default getRequestConfig(async ({ locale }) => {
  const validatedLocale = locale && siteConfig.locales.includes(locale as (typeof siteConfig.locales)[number])
    ? locale
    : siteConfig.defaultLocale;

  return {
    locale: validatedLocale,
    messages: (await import(`../src/messages/${validatedLocale}.json`)).default,
  };
});