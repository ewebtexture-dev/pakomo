import path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Run the www redirect before slash normalization, including static/media URLs.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{type: 'host', value: 'www\\.pakmoo\\.in'}],
        destination: 'https://pakmoo.in/:path*',
        statusCode: 301,
      },
      // Preserve Next.js's existing slash normalization on the canonical host.
      {source: '/:path+/', destination: '/:path+', statusCode: 308},
    ];
  },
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
