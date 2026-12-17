import type { NextConfig } from "next";
import withNextIntl from 'next-intl/plugin';

const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  async redirects() {
    return [
      {
        source: '/',
        destination: '/es',
        permanent: false,
      },
    ];
  },
};

export default withNextIntl('./i18n/request.ts')(nextConfig);
