/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/dream-mapping': ['./data/kjv-vpl.json.gz'],
      '/dream-mapping/page': ['./data/kjv-vpl.json.gz'],
    },
  },
}

export default nextConfig
