import { linkBrandMentions } from "@/lib/brand-links";
import { translator, type Locale } from "@/lib/i18n";
import { localizeMetadata } from "@/lib/i18n/metadata";
import type { Metadata } from "next";
import { ArticleLibrary } from "@/components/article-library";
import { Breadcrumbs } from "@/components/insights/breadcrumbs";
import { InsightsDirectory } from "@/components/insights/directory";
import { SiteHeader } from "@/components/site-header";
import { getArticleSummaries } from "@/lib/articles";
import {
  getInsightCategories,
  getInsightTopics,
  getArticlesForTopic,
  insightBreadcrumbJsonLd,
  validateInsightsAuthorityGraph,
} from "@/lib/insights";

export function ArticlesContent({locale="en"}:{locale?:Locale}) {
 const t=translator(locale);
  validateInsightsAuthorityGraph();
  const articles = getArticleSummaries();
  const categories = getInsightCategories().map(c=>({...c,articleCount:articles.filter(a=>a.language===locale&&a.category===c.name).length}));
  const topics = getInsightTopics().map(topic=>({...topic,articleCount:getArticlesForTopic(topic.slug,articles).filter(a=>a.language===locale).length}));

  return linkBrandMentions((
    <main lang={locale} className="bg-bone pt-20 text-ink sm:pt-24">
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            insightBreadcrumbJsonLd([{ name: "Insights", href: "/articles" }]),
          ),
        }}
        type="application/ld+json"
      />
      <SiteHeader transparentAtTop={false} contentLanguage={locale} />
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 lg:pb-16 lg:pt-12">
        <Breadcrumbs locale={locale} items={[{ label: locale === "ru" ? "Статьи" : "Insights" }]} />
        <p className="mt-8 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
          {t("Article Library")}</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-[0.9fr_0.55fr] lg:items-end">
          <h1 className="max-w-4xl font-serif text-5xl font-medium leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl lg:text-7xl">
            {t("Essays, field notes, and long-form thinking.")}</h1>
          <p className="max-w-xl text-base leading-7 text-graphite/72 lg:pb-2">
            {t("A clean archive for Alex Lindholm's writing in English and Russian. Every piece remains in its original language, with source dates, links, and formatting preserved where reasonable.")}</p>
        </div>
      </section>
      <InsightsDirectory categories={categories} topics={topics} locale={locale} />
      <ArticleLibrary articles={articles} locale={locale} />
    </main>
  ));
}
