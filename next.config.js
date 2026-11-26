import path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['ffmpeg-static'],
  outputFileTracingIncludes: {'/api/admin/videos':['./node_modules/ffmpeg-static/**/*']},
  outputFileTracingExcludes: {'/*':['./.data/**/*']},
  experimental: { cpus: 1, webpackMemoryOptimizations: true, middlewareClientMaxBodySize: '55mb' },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@assets': path.resolve(process.cwd(), 'assets'),
    };
    return config;
  },
};

export default nextConfig;
