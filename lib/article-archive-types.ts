import type { ArticleSummary } from "@/lib/articles";

export const archivePageSize = 24;

export type ArticleCardData = Pick<ArticleSummary,
  "slug" | "href" | "title" | "excerpt" | "originalDate" | "date" | "language" |
  "authorPick" | "coverImage" | "coverImageAlt" | "source" | "readingTime" | "category" | "tags"
>;

export type ArticleSearchEntry = ArticleCardData & { bodyText: string };

export function articleYear(article: Pick<ArticleCardData, "originalDate" | "date">) {
  return (article.originalDate || article.date)?.match(/^\d{4}/)?.[0] ?? "";
}

export function archiveHref(locale: "en" | "ru", page = 1) {
  const base = locale === "ru" ? "/ru/articles" : "/articles";
  return page > 1 ? `${base}/page/${page}` : base;
}

export function normalizeSearch(text: string) {
  return text.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
