import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3", "sharp"],
  experimental: {
    // Proxy buffers request bodies (default 10MB). Large multi-image uploads
    // were truncated → "Failed to parse body as FormData".
    proxyClientMaxBodySize: "100mb",
    serverActions: {
      bodySizeLimit: "100mb",
    },
    // Marks this install as the security-advisory upgrade path (16.4.0 → 16.4.2).
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/sv",
        permanent: false,
      },
      {
        source: "/uk",
        destination: "/sv",
        permanent: true,
      },
      {
        source: "/uk/:path*",
        destination: "/sv/:path*",
        permanent: true,
      },
      {
        source: "/catalog",
        destination: "/sv/catalog",
        permanent: false,
      },
      {
        source: "/catalog/:slug",
        destination: "/sv/catalog/:slug",
        permanent: false,
      },
      {
        source: "/kategori/:slug",
        destination: "/sv/kategori/:slug",
        permanent: false,
      },
      {
        source: "/about",
        destination: "/sv/about",
        permanent: false,
      },
      {
        source: "/contact",
        destination: "/sv/contact",
        permanent: false,
      },
      {
        source: "/services",
        destination: "/sv/services",
        permanent: false,
      },
      {
        source: "/projects",
        destination: "/sv/projects",
        permanent: false,
      },
      {
        source: "/offers",
        destination: "/sv/offers",
        permanent: false,
      },
      {
        source: "/partnerships",
        destination: "/sv/partnerships",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
