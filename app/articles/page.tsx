import { ArticlesContent } from "@/components/articles-content";
import { localizeMetadata } from "@/lib/i18n/metadata";
import type { Metadata } from "next";

const original: Metadata = {
  title: "Startups, AI and the Dutch Startup Visa",
  description:
    "Explore Alex Lindholm’s guides to the Dutch startup visa, fundraising and product validation, with case studies on AI companies and venture investing.",
  openGraph: {
    title: "Startups, AI and the Dutch Startup Visa | Alex Lindholm",
    description:
      "Founder guides and case studies on Dutch startup visas, venture funding and AI.",
    url: "/articles",
    type: "website",
  },
  alternates: {
    canonical: "/articles",
    types: {
      "application/rss+xml": [
        { url: "/feeds/articles-en.xml", title: "English articles RSS" },
        { url: "/feeds/articles-ru.xml", title: "Russian articles RSS" },
      ],
    },
  },
};

export const metadata = localizeMetadata(original, "/articles", "en");

export default function Page(){return <ArticlesContent locale="en"/>;}
