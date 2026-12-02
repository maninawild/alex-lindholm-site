import { linkBrandMentions } from "@/lib/brand-links";
import { translator, localizedHref, type Locale } from "@/lib/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InsightArticleGrid } from "@/components/insights/article-grid";
import { InsightsLandingHeader } from "@/components/insights/landing-header";
import { SiteHeader } from "@/components/site-header";
import {
  getArticlesForCategory,
  getInsightCategories,
  getInsightCategory,
  getTopicsForCategory,
  insightBreadcrumbJsonLd,
} from "@/lib/insights";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getInsightCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
  locale = "en",
}: CategoryPageProps & {locale?:Locale}): Promise<Metadata> {
  const t = translator(locale);
  const { slug } = await params;
  const category = getInsightCategory(slug);
  if (!category) return {};

  const path = `/articles/categories/${category.slug}`;
  return {
    title: `${t(category.name)} ${t("Insights")}`,
    description: t(category.description),
    alternates: { canonical: path },
    openGraph: {
      title: `${t(category.name)} ${t("Insights")} | Alex Lindholm`,
      description: t(category.description),
      url: path,
      type: "website",
    },
  };
}

export async function CategoryPage({ params, locale = "en" }: CategoryPageProps & {locale?: Locale}) {
  const t = translator(locale);
  const href = (value: string) => localizedHref(value, locale);
  const { slug } = await params;
  const category = getInsightCategory(slug);
  if (!category) notFound();

  const articles = getArticlesForCategory(slug).filter(a => a.language === locale);
  const topics = getTopicsForCategory(category.name);
  const breadcrumbs = [
    { name: "Insights", href: href("/articles") },
    { name: "Categories", href: href("/articles#categories") },
    { name: category.name, href: `/articles/categories/${category.slug}` },
  ];

  return linkBrandMentions((
    <main lang={locale} className="bg-bone pt-20 text-ink sm:pt-24">
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(insightBreadcrumbJsonLd(breadcrumbs.map(item => ({...item, name:t(item.name), href:href(item.href)})))),
        }}
        type="application/ld+json"
      />
      <SiteHeader transparentAtTop={false} contentLanguage={locale} />
      <InsightsLandingHeader
        locale={locale}
        breadcrumbs={[
          { label: t("Insights"), href: href("/articles") },
          { label: t("Categories"), href: href("/articles#categories") },
          { label: t(category.name) },
        ]}
        description={t(category.description)}
        eyebrow={t("Insights category")}
        meta={`${articles.length} ${locale === "ru" ? "статей" : articles.length === 1 ? "article" : "articles"}`}
        title={t(category.name)}
      />
      {topics.length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-copper">
            {t("Related knowledge paths")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {topics.map((topic) => (
              <Link
                className="rounded-md border border-ink/10 bg-white px-4 py-3 text-sm font-medium transition hover:border-electric hover:text-electric"
                href={href(`/articles/topics/${topic.slug}`)}
                key={topic.slug}
              >
                {t(topic.name)} · {topic.articleCount}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <InsightArticleGrid articles={articles} locale={locale} />
      </section>
    </main>
  ));
}
