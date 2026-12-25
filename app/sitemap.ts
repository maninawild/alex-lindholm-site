import { publicLocaleRoutes, localizedHref } from "@/lib/i18n";
import type { MetadataRoute } from "next";
import { archiveHref } from "@/lib/article-archive-types";
import { getArchivePageCount } from "@/lib/article-archive";
import { events } from "@/data/events";
import { baseUrl, seoPages } from "@/data/seo-pages";
import { articleModifiedDate, getArticleTranslations, getIndexableArticles } from "@/lib/articles";
import {
  getArticlesForTopic,
  getInsightCategories,
  getInsightTopics,
  insightAuthorHref,
} from "@/lib/insights";

export default function sitemap(): MetadataRoute.Sitemap {
  const indexable = getIndexableArticles();
  const routes = Array.from(new Set([
    ...publicLocaleRoutes,
    "/links",
    "/strategy-session",
    ...publicLocaleRoutes.map(path => localizedHref(path,"ru")),
    "/donate",
    "/donate/anya-tishinskaya",
    "/ru/donate",
    "/ru/donate/anya-tishinskaya",
    "/product-venture-leader",
    "/lectures-and-speaking",
    "/trips",
    "/ru/trips",
    "/ru/trips/hoge-veluwe",
    "/ru/courses/safe-investing",
    "/articles",
    ...getInsightCategories()
      .filter((category) => category.articleCount > 0)
      .map((category) => `/articles/categories/${category.slug}`),
    ...getInsightTopics()
      .filter((topic) => new Set(getArticlesForTopic(topic.slug, indexable).map((article) => article.language)).size === 2)
      .map((topic) => `/articles/topics/${topic.slug}`),
    insightAuthorHref(),
    ...events.map((event) => `/events/${event.slug}`),
    ...Object.values(seoPages).map((page) => page.path),
  ]));

  const allRoutes = Array.from(new Set([...routes, ...routes.map(route => localizedHref(route, "ru"))]));
  const eventImages = new Map(events.map(event => [
    `/events/${event.slug}`,
    [event.coverImage, ...event.galleryImages].map(src => `${baseUrl}${src}`),
  ]));
  const publicPages: MetadataRoute.Sitemap = allRoutes.map((route) => {
    const en = route.replace(/^\/ru(?=\/|$)/, "") || "/";
    const ru = localizedHref(en, "ru");
    return {
      url: `${baseUrl}${route}`,
      ...(ru !== en ? { alternates: { languages: { en: `${baseUrl}${en}`, ru: `${baseUrl}${ru}` } } } : {}),
      images: eventImages.get(en),
      changeFrequency: route === "/" ? "weekly" : "monthly",
      priority: route === "/" ? 1 : 0.75,
    };
  });

  const articles: MetadataRoute.Sitemap = indexable.map((article) => {
    const translations = getArticleTranslations(article,indexable);
    const languages = Object.fromEntries(
      [article, ...translations].map((translation) => [
        translation.language,
        `${baseUrl}${translation.href}`,
      ]),
    );

    return {
      url: `${baseUrl}${article.href}`,
      lastModified: articleModifiedDate(article),
      changeFrequency: "monthly",
      priority: 0.7,
      ...(Object.keys(languages).length > 1
        ? {
            alternates: {
              languages,
            },
          }
        : {}),
    };
  });

  const locales = ["en", "ru"] as const;
  const pageCounts = { en: getArchivePageCount("en"), ru: getArchivePageCount("ru") };
  const archivePages: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    Array.from({ length: pageCounts[locale] - 1 }, (_, index) => {
      const page = index + 2;
      return {
        url: `${baseUrl}${archiveHref(locale, page)}`,
        ...(page <= Math.min(pageCounts.en, pageCounts.ru)
          ? { alternates: { languages: { en: `${baseUrl}${archiveHref("en", page)}`, ru: `${baseUrl}${archiveHref("ru", page)}` } } }
          : {}),
      };
    }),
  );

  return [...publicPages, ...archivePages, ...articles];
}
