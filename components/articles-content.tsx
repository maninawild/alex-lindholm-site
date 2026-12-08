import { linkBrandMentions } from "@/lib/brand-links";
import { translator, type Locale } from "@/lib/i18n";
import { ArticleLibrary } from "@/components/article-library";
import { Breadcrumbs } from "@/components/insights/breadcrumbs";
import { InsightsDirectory } from "@/components/insights/directory";
import { SiteHeader } from "@/components/site-header";
import { ArticleCard } from "@/components/article-card";
import { getArchiveSummaries } from "@/lib/article-archive";
import { archiveHref, archivePageSize, articleYear } from "@/lib/article-archive-types";
import {
  getInsightCategories,
  getInsightTopics,
  getArticlesForTopic,
  insightBreadcrumbJsonLd,
} from "@/lib/insights";

export function ArticlesContent({ locale = "en", page = 1 }: { locale?: Locale; page?: number }) {
  const t = translator(locale);
  const articles = getArchiveSummaries();
  const localArticles = articles.filter((article) => article.language === locale);
  const cards = localArticles.slice((page - 1) * archivePageSize, page * archivePageSize);
  const totalPages = Math.max(1, Math.ceil(localArticles.length / archivePageSize));
  const tags = [...new Set(articles.flatMap((article) => [article.category, ...article.tags]))]
    .sort((a, b) => t(a).localeCompare(t(b), locale));
  const years = [...new Set(articles.map(articleYear).filter(Boolean))].sort().reverse();
  const pageLabel = locale === "ru" ? "Страницы архива" : "Archive pages";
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
      <ArticleLibrary locale={locale} tags={tags} years={years}>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((article) => <ArticleCard key={article.slug} article={article} locale={locale} />)}
        </div>
        {totalPages > 1 && (
          <nav aria-label={pageLabel} className="mt-8 flex flex-wrap items-center gap-2">
            {page > 1 && <a className="px-3 py-2 text-sm text-electric" href={archiveHref(locale, page - 1)} rel="prev">
              {locale === "ru" ? "Назад" : "Previous"}
            </a>}
            {Array.from({ length: totalPages }, (_, index) => {
              const number = index + 1;
              return number === page
                ? <span key={number} aria-current="page" className="rounded border border-ink/15 px-3 py-2 text-sm">{number}</span>
                : <a key={number} className="px-3 py-2 text-sm text-electric" href={archiveHref(locale, number)}>{number}</a>;
            })}
            {page < totalPages && <a className="px-3 py-2 text-sm text-electric" href={archiveHref(locale, page + 1)} rel="next">
              {locale === "ru" ? "Далее" : "Next"}
            </a>}
          </nav>
        )}
      </ArticleLibrary>
    </main>
  ));
}
