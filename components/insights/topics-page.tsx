import { linkBrandMentions } from "@/lib/brand-links";
import { translator, localizedHref, type Locale } from "@/lib/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InsightArticleGrid } from "@/components/insights/article-grid";
import { InsightsLandingHeader } from "@/components/insights/landing-header";
import { SiteHeader } from "@/components/site-header";
import {
  getArticlesForTopic,
  getInsightTopic,
  getInsightTopics,
  insightBreadcrumbJsonLd,
} from "@/lib/insights";

type TopicPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getInsightTopics().map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
  locale = "en",
}: TopicPageProps & {locale?:Locale}): Promise<Metadata> {
  const t = translator(locale);
  const { slug } = await params;
  const topic = getInsightTopic(slug);
  if (!topic) return {};

  const path = `/articles/topics/${topic.slug}`;
  return {
    title: t(topic.name),
    robots: { index: getArticlesForTopic(slug).some((article) => article.language === locale && article.robots === "index"), follow: true },
    description: t(topic.description),
    alternates: { canonical: path },
    openGraph: {
      title: `${t(topic.name)} | Alex Lindholm ${t("Insights")}`,
      description: t(topic.description),
      url: path,
      type: "website",
    },
  };
}

export async function TopicPage({ params, locale = "en" }: TopicPageProps & {locale?: Locale}) {
  const t = translator(locale);
  const href = (value: string) => localizedHref(value, locale);
  const { slug } = await params;
  const topic = getInsightTopic(slug);
  if (!topic) notFound();

  const articles = getArticlesForTopic(slug).filter(a => a.language === locale);
  const ruCounts: Record<string, string> = { one: "статья", few: "статьи", many: "статей" };
  const breadcrumbs = [
    { name: "Insights", href: href("/articles") },
    { name: "Topics", href: href("/articles#topics") },
    { name: topic.name, href: `/articles/topics/${topic.slug}` },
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
          { label: t("Topics"), href: href("/articles#topics") },
          { label: t(topic.name) },
        ]}
        description={t(topic.description)}
        eyebrow={t("Knowledge path")}
        meta={`${articles.length} ${locale === "ru" ? (ruCounts[new Intl.PluralRules("ru").select(articles.length)] ?? "статей") : articles.length === 1 ? "article" : "articles"}`}
        title={t(topic.name)}
      />
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <InsightArticleGrid articles={articles} locale={locale} />
      </section>
    </main>
  ));
}
