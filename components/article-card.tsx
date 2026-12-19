import Image from "next/image";
import { articleLanguages, type ArticleLanguage } from "@/data/article-taxonomy";
import { translator, type Locale } from "@/lib/i18n";
import { linkBrandMentions } from "@/lib/brand-links";
import type { ArticleCardData } from "@/lib/article-archive-types";

export function ArticleCard({ article, locale }: { article: ArticleCardData; locale: Locale }) {
 const t=translator(locale);
  const languageLabel = articleLanguages[article.language];
  const showCover = article.coverImage && !/^\/media\/articles\/editorial\/[^/]+\.svg$/i.test(article.coverImage);

  return linkBrandMentions((
    <article lang={article.language} className="group flex min-h-[420px] flex-col overflow-hidden rounded-md border border-ink/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-electric/40 hover:shadow-quiet">
      {showCover ? (
        <a href={article.href} className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-ink/8 bg-bone">
            <Image
              src={article.coverImage}
              alt={article.coverImageAlt} lang={article.language}
              width={800}
              height={500}
              sizes="(min-width: 1280px) 25rem, (min-width: 768px) 45vw, 92vw"
              loading="lazy"
              className="h-full w-full object-cover"
            />
        </a>
      ) : null}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-graphite/52">
            <span>{locale === "ru" ? (article.language === "ru" ? "Русский" : "Английский") : languageLabel}</span>
            <span>/</span>
            <span>{formatCardDate(article.originalDate || article.date, locale)}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {article.source ? (
              <span className="rounded-md border border-ink/10 px-2.5 py-1 text-xs text-graphite/65">
                {article.source}
              </span>
            ) : null}
            <span className="rounded-md border border-ink/10 px-2.5 py-1 text-xs text-graphite/65">
              {article.readingTime} {t("min read")}
            </span>
          </div>
          <h2 className="mt-5 font-serif text-3xl leading-[1.08] tracking-[-0.01em] text-ink">
            <a href={article.href}>{article.title}</a>
          </h2>
          <p className="mt-4 line-clamp-4 text-sm leading-6 text-graphite/72">{article.excerpt}</p>
        </div>

        <div className="mt-8">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-blue-50 px-3 py-1.5 text-xs text-ink">{t(article.category)}</span>
            {article.tags.slice(0, 2).map((tag) => (
              <span key={t(tag)} className="rounded-md border border-ink/10 px-3 py-1.5 text-xs text-graphite/68">
                {t(tag)}
              </span>
            ))}
          </div>
          <a className="mt-6 inline-flex text-sm font-medium text-electric transition group-hover:translate-x-1" href={article.href}>
            {t("Read article")}</a>
        </div>
      </div>
    </article>
  ));
}

function formatCardDate(date: string | undefined, language: ArticleLanguage) {
  if (!date) return language === "ru" ? "Без даты" : "Undated";

  const monthOnly = /^\d{4}-\d{2}$/.test(date);
  return new Intl.DateTimeFormat(language === "ru" ? "ru-RU" : "en-US", {
    year: "numeric",
    month: "long",
    ...(monthOnly ? {} : { day: "numeric" }),
  }).format(new Date(date));
}
