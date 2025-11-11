import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ✅ enable static export in Next.js 15+
  output: 'export',

  productionBrowserSourceMaps: true, // Enable source maps in production temporarily for debugging

  // Preserve existing Webpack dev middleware settings
  webpackDevMiddleware: (config: any) => {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };
    return config;
  },

  // Preserve existing Webpack config for SVG handling
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      issuer: /\.[jt]sx?$/,
      use: ["@svgr/webpack"],
    });
    return config;
  },
};

export default nextConfig;
