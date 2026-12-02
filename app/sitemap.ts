import { publicLocaleRoutes, localizedHref } from "@/lib/i18n";
import type { MetadataRoute } from "next";
import { events } from "@/data/events";
import { baseUrl, seoPages } from "@/data/seo-pages";
import { getArticleTranslations, getIndexableArticles } from "@/lib/articles";
import {
  getInsightCategories,
  getInsightTopics,
  insightAuthorHref,
} from "@/lib/insights";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = Array.from(new Set([
    "",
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
      .filter((topic) => topic.articleCount > 0)
      .map((topic) => `/articles/topics/${topic.slug}`),
    insightAuthorHref(),
    ...events.map((event) => `/events/${event.slug}`),
    ...Object.values(seoPages).map((page) => page.path),
  ]));

  const allRoutes = Array.from(new Set([...routes,...routes.map(route => localizedHref(route || "/", "ru"))]));
  const publicPages: MetadataRoute.Sitemap = allRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    ...(localizedHref(route.replace(/^\/ru(?=\/|$)/,"") || "/","ru") !== (route.replace(/^\/ru(?=\/|$)/,"") || "/") ? {alternates:{languages:{en:`${baseUrl}${route.replace(/^\/ru(?=\/|$)/,"") || "/"}`,ru:`${baseUrl}${localizedHref(route.replace(/^\/ru(?=\/|$)/,"") || "/","ru")}`}}} : {}),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.75,
  }));

  const indexable = getIndexableArticles();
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
      lastModified: article.date || article.originalDate,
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

  return [...publicPages, ...articles];
}
