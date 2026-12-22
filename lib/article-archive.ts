import { getArticleSummaries, getAllArticles } from "@/lib/articles";
import { archivePageSize, normalizeSearch, type ArticleCardData } from "@/lib/article-archive-types";
import type { Locale } from "@/lib/i18n";

let publishedSummaries: ReturnType<typeof getArticleSummaries> | undefined;

export function getArchiveSummaries() {
  if (process.env.NODE_ENV !== "production") return getArticleSummaries();
  // Markdown files are fixed for the lifetime of a production deployment.
  return publishedSummaries ??= getArticleSummaries();
}

export function getArchivePageCount(locale: Locale) {
  return Math.max(1, Math.ceil(
    getArchiveSummaries().filter((article) => article.language === locale).length / archivePageSize,
  ));
}

export function toArticleCard({
  slug, href, title, excerpt, authorPick, originalDate, date, language, coverImage, coverImageAlt, source, readingTime, category, tags,
}: ArticleCardData): ArticleCardData {
  return { slug, href, title, excerpt, authorPick, originalDate, date, language, coverImage, coverImageAlt, source, readingTime, category, tags };
}

export function getArticleSearchIndex(locale: Locale) {
  return getAllArticles().filter((article) => article.language === locale).map((article) => ({
    ...toArticleCard(article),
    bodyText: normalizeSearch(article.body
      .replace(/!?\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/https?:\/\/[^\s]+/g, "")),
  }));
}
