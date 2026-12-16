import type { NextConfig } from "next";
import withNextIntl from 'next-intl/plugin';

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
};

// Use Windows-style path for next-intl plugin running in Windows Node.js
export default withNextIntl('./i18n/request.ts')(nextConfig);
