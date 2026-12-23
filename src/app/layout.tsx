import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist } from "next/font/google";
import { ConsentDefaults } from "@/components/ConsentDefaults";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { HistoryMarker } from "@/components/HistoryMarker";
import { MetaPixel } from "@/components/MetaPixel";
import { getAnalyticsSettings } from "@/lib/getSiteContent";
import { getSiteUrl, siteName } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1a17" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: "Showroom i Stockholm — ytterdörrar, innerdörrar, dolda dörrar och golv.",
  applicationName: siteName,
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  verification: {
    google: "HWcCvMdR8aI0Z6ZWsGqsWjw7uLpgxRbNsUUgKZIS_6U",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: "default",
  },
  other: {
    "geo.region": "SE-AB",
    "geo.placename": "Sundbyberg",
    "geo.position": "59.3779;17.9692",
    ICBM: "59.3779, 17.9692",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const headerList = await headers();
  const locale = headerList.get("x-hh-locale");
  const lang = locale === "en" ? "en-GB" : "sv-SE";
  const analytics = getAnalyticsSettings();
  return (
    <html lang={lang} className={`${geistSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">{children}</body>
      <HistoryMarker />
      <ConsentDefaults />
      <GoogleTagManager gtmId={analytics.gtmId} adsId={analytics.googleAdsId} />
      <GoogleAnalytics gaId={analytics.ga4Id} />
      <MetaPixel pixelId={analytics.metaPixelId} />
    </html>
  );
}
