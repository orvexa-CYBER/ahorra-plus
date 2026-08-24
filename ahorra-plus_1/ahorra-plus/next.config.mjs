/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }, // ajusta a dominios concretos en producción
    ],
  },
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
