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
  const featuredKeys = ["startup-visa-netherlands-2026-complete-founder-guide", "reachd-ai-investment-notes", "ai-thinking-is-a-muscle", "2020-07-23-kozha-protiv-algoritmov"];
  const featured = featuredKeys.flatMap((key) => localArticles.filter((article) => (article.translationKey || article.slug) === key));
  const pageLabel = locale === "ru" ? "Страницы архива" : "Archive pages";
  const categories = getInsightCategories().map(c=>({...c,articleCount:articles.filter(a=>a.language===locale&&a.category===c.name).length}));
  const topics = getInsightTopics().map(topic=>({...topic,articleCount:getArticlesForTopic(topic.slug,localArticles).filter(a=>a.robots === "index").length}));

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
      <section className="mx-auto max-w-7xl px-5 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-7">
        <Breadcrumbs locale={locale} items={[{ label: locale === "ru" ? "Статьи" : "Insights" }]} />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
            {locale === "ru" ? "Статьи" : "Articles"}
          </h1>
          <a href="#topics" className="inline-flex min-h-11 items-center text-sm font-medium text-electric underline underline-offset-4">
            {locale === "ru" ? "К темам" : "Browse topics"}
          </a>
        </div>
      </section>
      <ArticleLibrary locale={locale} tags={tags} years={years}>
        {page === 1 && featured.length > 0 ? (
          <section aria-labelledby="archive-featured" className="mt-6">
            <h2 id="archive-featured" className="font-serif text-2xl font-medium">
              {locale === "ru" ? "С чего начать" : "Start here"}
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((article) => (
                <li key={article.slug}>
                  <a href={article.href} className="flex min-h-11 items-center rounded-md border border-ink/10 bg-white px-3 py-2 text-sm font-medium leading-snug text-ink hover:border-electric/40 hover:text-electric">
                    {article.authorPick ? <span aria-label={locale === "ru" ? "Выбор автора" : "Author’s pick"} className="mr-2 text-amber-700">★</span> : null}
                    {article.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <h2 className="mt-7 font-serif text-2xl font-medium">
          {locale === "ru" ? "Все статьи" : "All articles"}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
      <InsightsDirectory categories={categories} topics={topics} locale={locale} />
    </main>
  ));
}
