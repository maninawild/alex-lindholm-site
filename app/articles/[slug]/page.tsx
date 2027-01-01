import { ArticleAuthorPick } from "@/components/article-author-pick";
import { linkBrandMentions } from "@/lib/brand-links";
import Image from "next/image";
import { translator, localizedHref, type Locale } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ConsultationTestimonials } from "@/components/consultation-testimonials";
import { ArticleShare } from "@/components/article-share";
import { MarkdownContent } from "@/components/markdown-content";
import { SiteHeader } from "@/components/site-header";
import {
  type Article,
  type ArticleSummary,
  articleBreadcrumbJsonLd,
  articleJsonLd,
  articleModifiedDate,
  formatArticleDate,
  getAllArticles,
  getArticleBySlug,
  getArticleTranslations,
} from "@/lib/articles";
import { insightAuthor } from "@/data/insights-taxonomy";
import { absoluteUrl, author } from "@/lib/site";
import {
  getFurtherReading,
  getPillarForArticle,
  getSupportingArticles,
  getTopicsForArticle,
  insightAuthorHref,
  insightCategoryHref,
  insightTopicHref,
} from "@/lib/insights";

const whatsappUrl = "https://wa.me/message/4OIGQ3FHUZQSD1";
const consultationUrl = "/strategy-session";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Article not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const translations = getArticleTranslations(article);
  const languageAlternates = Object.fromEntries(
    [article, ...translations].map((translation) => [
      translation.language,
      translation.href,
    ]),
  );

  return {
    title: article.seoTitle,
    description: article.metaDescription,
    robots: {
      index: article.robots === "index",
      follow: true,
    },
    alternates: {
      canonical: article.href,
      ...(Object.keys(languageAlternates).length > 1
        ? {
            languages: languageAlternates,
          }
        : {}),
    },
    openGraph: {
      title: article.openGraphTitle,
      description: article.openGraphDescription,
      url: article.href,
      type: "article",
      publishedTime: article.originalDate || article.date,
      modifiedTime: articleModifiedDate(article),
      authors: [author.name],
      tags: [...new Set([...article.tags, ...(article.hashtags ?? []).map((tag) => tag.slice(1))])],
      locale: article.language === "ru" ? "ru_RU" : "en_US",
      images: [
        {
          url: article.coverImage,
          alt: article.coverImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.openGraphTitle,
      description: article.openGraphDescription,
      images: [article.coverImage],
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) notFound();

  const isJEvents = article.source === "JEvents Петербург";
  const allArticles = getAllArticles().filter(item => item.language === article.language);
  const swedenPrefix = "shvetsiya-s-evrejskim-aktsentom-";
  const swedenSeries = isJEvents && (article.originalSlug || article.slug).startsWith(swedenPrefix)
    ? allArticles.filter(item => item.source === article.source && (item.originalSlug || item.slug).startsWith(swedenPrefix)).reverse()
    : [];
  const articleIndex = allArticles.findIndex((item) => item.slug === article.slug);
  const previousArticle = articleIndex >= 0 ? allArticles[articleIndex + 1] : undefined;
  const nextArticle = articleIndex > 0 ? allArticles[articleIndex - 1] : undefined;
  const related = getSupportingArticles(article).filter(item => item.language === article.language);
  const furtherReading = getFurtherReading(
    article,
    related.map((item) => item.slug),
  );
  const pillar = getPillarForArticle(article);
  const topics = getTopicsForArticle(article);
  const categoryHref = insightCategoryHref(article.category);
  const translations = getArticleTranslations(article);
  const isTelegramArticle = article.contentSource === "telegram_ru";
  const articleMedia = getArticleMedia(article);
  const articleContent = isTelegramArticle ? articleMedia.content : article.content;
  const preparedContent = removeLeadingTitleHeading(articleContent, article.title);
  const { body: renderedArticleContent, translationNote } = splitTranslationNote(preparedContent);
  const ru = article.language === "ru";
  const t = translator(article.language);
  const originalLanguage = article.translatedFrom || (isTelegramArticle || article.contentSource === "original_ru" ? "ru" : "en");
  const isTranslation = originalLanguage !== article.language;
  const counterpart = translations[0];
  const tags = [...new Map(
    [...article.tags.map(t), ...(article.hashtags ?? [])].map((tag) => [
      tag.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase(),
      tag,
    ]),
  ).values()];

  return linkBrandMentions((
    <main lang={article.language} className="bg-bone pt-20 text-ink sm:pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(article)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleBreadcrumbJsonLd(article, categoryHref)),
        }}
      />
      <SiteHeader
        transparentAtTop={false}
        contentLanguage={article.language}
        languageSwitch={counterpart ? {
          href: counterpart.href,
          label: counterpart.language.toUpperCase(),
          ariaLabel: counterpart.language === "ru" ? "Читать по-русски" : "Read in English",
        } : undefined}
      />

      <article lang={article.language} className="article-reading">
        <header className="mx-auto max-w-[52rem] px-5 pb-6 pt-5 sm:px-8 sm:pt-8">
          <nav aria-label={ru ? "Навигация статьи" : "Article navigation"} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-graphite/75">
            <Link className="inline-flex min-h-11 items-center transition hover:text-electric" href={localizedHref("/articles", article.language)}>
              {ru ? "← Все статьи" : "← Articles"}
            </Link>
            <span aria-hidden="true">/</span>
            <Link className="inline-flex min-h-11 items-center transition hover:text-electric" href={localizedHref(categoryHref, article.language)}>{t(article.category)}</Link>
          </nav>
          {article.authorPick ? <div className="mt-2"><ArticleAuthorPick locale={article.language} /></div> : null}
          <h1 className="mt-3 font-serif text-[2rem] font-medium leading-[1.08] tracking-[-0.02em] text-balance sm:text-[2.75rem] lg:text-[3.25rem]">
            {article.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6 text-graphite/70">
            <Link className="font-medium text-ink hover:text-electric" href={localizedHref(insightAuthorHref(), article.language)}>{isJEvents && ru ? "Алекс Линдхольм" : "Alex Lindholm"}</Link>
            <span aria-hidden="true">·</span>
            <time dateTime={article.originalDate || article.date}>{formatArticleDate(article.originalDate || article.date, article.language)}</time>
            <span aria-hidden="true">·</span>
            {article.updatedAt && article.lastReviewed && (
              <>
                <span>{ru ? "Обновлено" : "Updated"} <time dateTime={article.updatedAt}>{formatArticleDate(article.updatedAt, article.language)}</time></span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{article.readingTime} {ru ? "мин чтения" : "min read"}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-graphite/75">
            <span>{ru ? "Русский" : "English"}{isTranslation ? (ru ? " · перевод с английского" : " · translated from Russian") : (ru ? " · оригинал" : " · original")}</span>
            <LanguageSwitcher currentArticle={article} translations={translations} />
          </div>
          {isJEvents && article.sourceUrl ? (
            <p className="mt-2 text-sm leading-6 text-graphite/75">
              {ru ? "Впервые опубликовано на " : "First published by "}
              <a href={article.sourceUrl} className="text-electric underline underline-offset-4">
                {ru ? "JEvents Петербург" : "JEvents St Petersburg"}
              </a>
            </p>
          ) : null}
          <ArticleShare title={article.title} url={absoluteUrl(article.href)} locale={article.language} />
        </header>

        <div className="mx-auto max-w-[52rem] px-5 pb-12 sm:px-8 sm:pb-16">
          {(!isTelegramArticle || article.coverImage.startsWith("/media/articles/photography/commons-")) && !article.coverImage.endsWith(".svg") ? <ArticleCover article={article} /> : null}
          <div className={isJEvents ? "article-body jevents-photo-essay" : "article-body"} id="article-body">
            <MarkdownContent
              content={renderedArticleContent}
              actionHref={
                article.slug === "startup-visa-netherlands-2026-complete-founder-guide" ||
                article.slug === "startup-visa-netherlands-2026-complete-founder-guide-ru"
                  ? localizedHref(consultationUrl, article.language)
                  : undefined
              }
            />
            {isTelegramArticle ? <RelatedImageSection images={articleMedia.images} locale={article.language} /> : null}
          </div>

          <footer className="mt-10 space-y-6 border-t border-ink/10 pt-6">
            {!isJEvents || translationNote ? (
              <ContentSourceNotice article={article} translationNote={translationNote} hideSource={isJEvents} />
            ) : null}
            {swedenSeries.length > 1 ? (
              <nav aria-label={ru ? "Швеция с еврейским акцентом" : "Sweden with a Jewish Accent"} className="flex flex-wrap gap-4 text-sm">
                {swedenSeries.map((part, index) => (
                  part.slug === article.slug
                    ? <span key={part.slug} aria-current="page">{ru ? "Часть" : "Part"} {index + 1}</span>
                    : <Link key={part.slug} href={part.href} className="text-electric underline underline-offset-4">{ru ? "Часть" : "Part"} {index + 1}</Link>
                ))}
              </nav>
            ) : null}
            <div className="text-sm leading-7 text-graphite/70">
              <p>
                <span className="font-medium text-ink">{ru ? "По теме: " : "Explore: "}</span>
                <Link className="text-electric underline underline-offset-4" href={localizedHref(pillar.href, article.language)}>{t(pillar.name)}</Link>
                {topics.slice(1).map((topic) => (
                  <span key={topic.slug}> · <Link className="text-electric underline underline-offset-4" href={localizedHref(insightTopicHref(topic), article.language)}>{t(topic.name)}</Link></span>
                ))}
              </p>

            </div>
            {tags.length ? (
              <section aria-label={ru ? "Темы статьи" : "Article topics"} className="text-sm text-graphite/75">
                <h2 className="mb-2 font-medium text-ink">{ru ? "Темы статьи" : "Article topics"}</h2>
                <ul role="list" className="flex flex-wrap gap-2">
                  {tags.map((tag) => <li key={tag} className="rounded-full border border-ink/10 bg-white px-3 py-1">{tag}</li>)}
                </ul>
              </section>
            ) : null}
            <ArticleUpdateHistory article={article} />
          </footer>
        </div>
      </article>

      <section aria-label={ru ? "Об авторе и контакты" : "Author and contact"} className="border-t border-ink/10 bg-white py-8">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 md:grid-cols-2 md:items-start">
          <AuthorBlock locale={article.language} />
          <CtaBlock locale={article.language} slug={article.slug} />
        </div>
      </section>

      <ArticleNavigation previousArticle={previousArticle} nextArticle={nextArticle} locale={article.language} />

      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-white py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
              {ru ? "Статьи по теме" : "Related Articles"}
            </p>
            <p className="mt-3 text-sm leading-6 text-graphite/68">
              {ru ? "Материалы по теме: " : "Supporting reading: "}{t(pillar.name)}.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <a key={item.slug} href={item.href} className="rounded-md border border-ink/10 p-5 transition hover:border-electric/45 hover:shadow-quiet">
                  <p className="text-xs uppercase tracking-[0.14em] text-graphite/75">{t(item.category)}</p>
                  <h2 className="mt-3 font-serif text-2xl leading-tight">{item.title}</h2>
                  <p className="mt-4 text-sm leading-6 text-graphite/70">{item.metaDescription}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {furtherReading.length > 0 ? (
        <section className="border-t border-ink/10 bg-bone py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
              {ru ? "Читайте также" : "Further Reading"}
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {furtherReading.map((item) => (
                <Link
                  className="rounded-md border border-ink/10 bg-white p-5 transition hover:border-electric/45 hover:shadow-quiet"
                  href={item.href}
                  key={item.slug}
                >
                  <p className="text-xs uppercase tracking-[0.14em] text-graphite/75">
                    {item.category}
                  </p>
                  <h2 className="mt-3 font-serif text-2xl leading-tight">{item.title}</h2>
                  <p className="mt-4 text-sm leading-6 text-graphite/70">
                    {item.metaDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  ));
}

function removeLeadingTitleHeading(content: string, title: string) {
  const [firstLine, ...remainingLines] = content.split("\n");
  return firstLine === `# ${title}` ? remainingLines.join("\n").trimStart() : content;
}

function ArticleUpdateHistory({ article }: { article: ArticleSummary }) {
  if (!article.lastReviewed && article.updateHistory.length === 0) return null;

  return linkBrandMentions((
    <section className="mt-14 border-t border-ink/10 pt-8">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-copper">
        {article.language === "ru" ? "История статьи" : "Article history"}
      </p>
      {article.lastReviewed ? (
        <p className="mt-4 text-sm leading-6 text-graphite/72">
          <span className="font-medium text-ink">{article.language === "ru" ? "Последняя проверка:" : "Last reviewed:"}</span>{" "}
          <time dateTime={article.lastReviewed}>
            {formatReviewDate(article.lastReviewed, article.language)}
          </time>
        </p>
      ) : null}
      {article.updateHistory.length > 0 ? (
        <ol className="mt-5 space-y-3 border-l border-ink/12 pl-5">
          {article.updateHistory.map((entry, index) => {
            const [date, ...noteParts] = entry.split("|");
            const note = noteParts.join("|").trim();
            return (
              <li className="text-sm leading-6 text-graphite/72" key={`${entry}-${index}`}>
                <time className="font-medium text-ink" dateTime={date.trim()}>
                  {formatReviewDate(date.trim(), article.language)}
                </time>
                {note ? ` — ${note}` : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  ));
}

function formatReviewDate(
  date: string,
  language: ArticleSummary["language"],
) {
  return Number.isNaN(Date.parse(date))
    ? date
    : formatArticleDate(date, language);
}

type ArticleImage = {
  alt: string;
  src: string;
};

function getArticleMedia(article: ArticleSummary & { content?: string }) {
  const content = "content" in article && article.content ? article.content : "";
  const images: ArticleImage[] = [];
  const seen = new Set<string>();

  if (article.featuredImage) {
    images.push({ alt: article.title, src: article.featuredImage });
    seen.add(article.featuredImage);
  }

  const textBlocks = content
    .split(/\n{2,}/)
    .map((block) => {
      const image = block.trim().match(/^!\[([^\]]*)]\(([^)]+)\)$/);
      if (!image) return block;

      const [, alt, src] = image;
      if (!seen.has(src)) {
        images.push({ alt: alt || article.title, src });
        seen.add(src);
      }

      return "";
    })
    .filter((block) => block.trim());

  return {
    content: textBlocks.join("\n\n").trim(),
    images,
  };
}

function RelatedImageSection({ images, locale }: { images: ArticleImage[]; locale: Locale }) {
  if (images.length === 0) return null;

  const isGallery = images.length > 1;

  return linkBrandMentions((
    <section className="mt-14 border-t border-ink/10 pt-8">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-copper">
        {locale === "ru" ? (isGallery ? "Иллюстрации" : "Иллюстрация") : (isGallery ? "Related images" : "Related image")}
      </p>
      <div className={isGallery ? "mt-5 grid gap-4 sm:grid-cols-2" : "mt-5"}>
        {images.map((image) => (
          <figure key={image.src} className="overflow-hidden rounded-md border border-ink/10 bg-white p-3 shadow-quiet">
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              className="max-h-[620px] w-full rounded-[3px] object-contain"
            />
            {image.alt ? (
              <figcaption className="mt-3 text-xs leading-5 text-graphite/75">
                {image.alt}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  ));
}

function LanguageSwitcher({ currentArticle, translations }: { currentArticle: ArticleSummary; translations: ArticleSummary[] }) {
  if (translations.length === 0) return null;
  return linkBrandMentions((
    <nav aria-label={currentArticle.language === "ru" ? "Другие языки" : "Other languages"} className="flex flex-wrap gap-3">
      {translations.map((translation) => (
        <Link key={translation.slug} href={translation.href} hrefLang={translation.language} lang={translation.language}
          className="inline-flex min-h-11 items-center text-electric underline decoration-electric/30 underline-offset-4 hover:decoration-electric">
          {translation.language === "ru" ? "Читать по-русски" : "Read in English"}
        </Link>
      ))}
    </nav>
  ));
}

function ContentSourceNotice({ article, translationNote, hideSource }: {
  article: ArticleSummary;
  translationNote?: string;
  hideSource?: boolean;
}) {
  const ru = article.language === "ru";
  return linkBrandMentions((
    <section className="article-source text-sm leading-6 text-graphite/70" aria-label={ru ? "Источник и перевод" : "Source and translation"}>
      {translationNote ? <MarkdownContent content={translationNote.replace(/^>\s?/gm, "")} /> : null}
      {hideSource ? null : <p className={translationNote ? "mt-3" : ""}>
        <span className="font-medium text-ink">{ru ? "Источник: " : "Source: "}</span>
        {article.sourceUrl ? (
          <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-electric underline decoration-electric/25 underline-offset-4">{article.source}</a>
        ) : article.source}
      </p>}
    </section>
  ));
}

// Relocate only explicit editorial translation disclosures, never a quoted argument.
function splitTranslationNote(content: string) {
  const blocks = content.trimStart().split(/\n{2,}/);
  if (/^> (?:Перевод с английского|Translated (?:from|with)|Translation (?:from|into))/i.test(blocks[0] || "")) {
    return { translationNote: blocks[0], body: blocks.slice(1).join("\n\n") };
  }
  return { body: content, translationNote: undefined };
}

function ArticleNavigation({
  previousArticle,
  nextArticle,
  locale,
}: {
  previousArticle?: ArticleSummary;
  nextArticle?: ArticleSummary;
  locale: Locale;
}) {
  if (!previousArticle && !nextArticle) return null;

  return linkBrandMentions((
    <section className="border-t border-ink/10 bg-bone py-12">
      <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 md:grid-cols-2">
        {previousArticle ? (
          <a href={previousArticle.href} className="rounded-md border border-ink/10 bg-white p-5 transition hover:border-electric/45 hover:shadow-quiet">
            <p className="text-xs uppercase tracking-[0.16em] text-graphite/75">{locale === "ru" ? "Предыдущая статья" : "Previous article"}</p>
            <h2 className="mt-3 font-serif text-2xl leading-tight">{previousArticle.title}</h2>
            <p className="mt-3 text-sm leading-6 text-graphite/70">{formatArticleDate(previousArticle.originalDate || previousArticle.date, previousArticle.language)}</p>
          </a>
        ) : (
          <div />
        )}

        {nextArticle ? (
          <a href={nextArticle.href} className="rounded-md border border-ink/10 bg-white p-5 text-left transition hover:border-electric/45 hover:shadow-quiet md:text-right">
            <p className="text-xs uppercase tracking-[0.16em] text-graphite/75">{locale === "ru" ? "Следующая статья" : "Next article"}</p>
            <h2 className="mt-3 font-serif text-2xl leading-tight">{nextArticle.title}</h2>
            <p className="mt-3 text-sm leading-6 text-graphite/70">{formatArticleDate(nextArticle.originalDate || nextArticle.date, nextArticle.language)}</p>
          </a>
        ) : null}
      </div>
    </section>
  ));
}

function ArticleCover({ article }: { article: Article }) {
  const portrait = article.imageWidth && article.imageHeight && article.imageWidth < article.imageHeight;

  return (
    <figure className={portrait ? "mx-auto mb-8 max-w-lg" : "mb-8"}>
      <Image
        src={article.coverImage}
        alt={article.coverImageAlt}
        width={article.imageWidth ?? 960}
        height={article.imageHeight ?? 540}
        sizes={portrait
          ? "(min-width: 552px) 512px, calc(100vw - 40px)"
          : "(min-width: 832px) 768px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)"}
        loading="eager"
        className="block h-auto w-full rounded-md"
      />
      {article.imageCaption || article.imageCredit ? (
        <figcaption className="mt-2 text-sm leading-6 text-graphite/75">
          {article.imageCaption}
          {article.imageCredit ? (
            <span className="block">
              {article.imageSourceUrl ? (
                <a className="text-electric underline underline-offset-2" href={article.imageSourceUrl}>{article.imageCredit}</a>
              ) : article.imageCredit}
              {article.imageLicense ? (
                <> · {article.imageLicenseUrl ? <a className="text-electric underline underline-offset-2" href={article.imageLicenseUrl}>{article.imageLicense}</a> : article.imageLicense}</>
              ) : null}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function AuthorBlock({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return linkBrandMentions((
    <section className="rounded-md border border-ink/10 bg-white p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-graphite/75">{locale === "ru" ? "Автор" : "Author"}</p>
      <h2 className="mt-3 text-xl font-semibold">
        <Link className="transition hover:text-electric" href={localizedHref(insightAuthorHref(), locale)}>
          Alex Lindholm
        </Link>
      </h2>
      <p className="mt-3 text-sm leading-6 text-graphite/72">
        {t(insightAuthor.role)}. {locale === "ru" ? "Экспертиза: " : "Expertise in "}
        {insightAuthor.expertise.slice(0, 3).map(t).join(", ")}.
      </p>
      <Link className="mt-4 block text-sm font-medium text-electric" href={localizedHref(insightAuthorHref(), locale)}>
        {locale === "ru" ? "Экспертиза и статьи" : "View expertise and articles"}
      </Link>
    </section>
  ));
}

function CtaBlock({ locale, slug }: { locale: Locale; slug: string }) {
  const ru = locale === "ru";
  const topic = slug.replace(/-ru$/, "");
  const prompt = topic.startsWith("startup-visa-")
    ? (ru ? "Разберём, чем ваш продукт отличается от местных решений и что показать фасилитатору." : "Let’s compare your product with Dutch alternatives and decide what to show a facilitator.")
    : ["openai-ad-run-rate-vibe-accounting", "arife-biotech-immigrant-founders", "2026-11-11-grok-startup-program"].includes(topic)
      ? (ru ? "Принесите презентацию для инвесторов. Проверим, какие цифры подтверждают спрос и какие вопросы стоит ожидать." : "Bring your pitch deck. We’ll check which numbers support your story and what an investor might question.")
      : null;
  return linkBrandMentions((
    <section className="rounded-md border border-blue-100 bg-blue-50 p-5 text-ink">
      <p className="text-xs uppercase tracking-[0.16em] text-graphite/75">{locale === "ru" ? "Продолжим разговор" : "Continue the conversation"}</p>
      {prompt && <p className="mt-3 text-base leading-6">{prompt}</p>}
      <div className="mt-4 grid gap-2">
        <a className="rounded-md bg-white px-4 py-3 text-center text-sm font-medium text-graphite transition hover:bg-white/90" href={localizedHref(consultationUrl, locale)}>
          {ru ? "Разобрать проект · 60 мин · €100" : "Review your project · 60 min · €100"}
        </a>
        <a className="rounded-md border border-electric/25 px-4 py-3 text-center text-sm font-medium text-ink transition hover:border-electric" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          {locale === "ru" ? "Написать в WhatsApp" : "Message on WhatsApp"}
        </a>
      </div>
      <div className="mt-4">
        <ConsultationTestimonials locale={locale} limit={2} stacked />
      </div>
    </section>
  ));
}
