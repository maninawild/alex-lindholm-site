import { SiteDocument } from "@/components/site-document";
import { getAllArticles } from "@/lib/articles";
import { sitePreview } from "@/lib/i18n/metadata";
import { ConversionEvents } from "@/components/conversion-events";
import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { SiteAnalytics } from "@/components/site-analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { PublicOnlyEnhancements } from "@/components/public-only-enhancements";
import { personJsonLd, siteUrl, websiteJsonLd } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const siteDescription =
  "Alex Lindholm advises founders in the Netherlands on startup validation, fundraising and the Dutch startup visa. Read case studies or book a strategy session.";
const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION;
const bingSiteVerification = process.env.BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Alex Lindholm | Startup Advisor in the Netherlands",
    template: "%s | Alex Lindholm",
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Alex Lindholm",
    "Product and Venture Mentor",
    "Venture Builder Netherlands",
    "Accelerator Program Director",
    "Startup Incubation",
    "Product Discovery",
    "Innovation and Incubation",
    "Entrepreneur in Residence",
    "Portfolio Analyst",
    "Business Development Netherlands",
  ],
  openGraph: {
    title: "Alex Lindholm | Startup Advisor in the Netherlands",
    description: siteDescription,
    url: siteUrl,
    siteName: "Alex Lindholm",
    images: [sitePreview("en")],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Alex Lindholm | Startup Advisor in the Netherlands",
    description: siteDescription,
  },
  verification: {
    ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
    ...(bingSiteVerification
      ? {
          other: {
            "msvalidate.01": bingSiteVerification,
          },
        }
      : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const exceptions = getAllArticles()
    .filter(article => (article.language === "ru") !== article.slug.endsWith("-ru"))
    .map(article => article.slug);
  return (
    <SiteDocument className={`${inter.variable} ${newsreader.variable}`} exceptions={exceptions}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([websiteJsonLd(siteDescription), personJsonLd()]),
        }}
      />
      {children}
      <PublicOnlyEnhancements />
      <SiteAnalytics />
      <ConversionEvents enabled={process.env.SITE_METRICS_ENABLED === "true"} />
      <SpeedInsights />
    </SiteDocument>
  );
}
