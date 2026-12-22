import { ArticleAuthorPick } from "@/components/article-author-pick";
import Image from "next/image";
import { type ArticleLanguage } from "@/data/article-taxonomy";
import { translator, type Locale } from "@/lib/i18n";
import { linkBrandMentions } from "@/lib/brand-links";
import type { ArticleCardData } from "@/lib/article-archive-types";

export function ArticleCard({ article, locale }: { article: ArticleCardData; locale: Locale }) {
  const t = translator(locale);
  const showCover = article.coverImage && !/^\/media\/articles\/editorial\/[^/]+\.svg$/i.test(article.coverImage);

  return linkBrandMentions((
    <article lang={article.language} className="group flex flex-col overflow-hidden rounded-md border border-ink/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-electric/40 hover:shadow-quiet">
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

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-graphite/65">
          {article.authorPick ? <ArticleAuthorPick locale={locale} /> : null}
          <span>{formatCardDate(article.originalDate || article.date, locale)}</span>
          {article.language !== locale ? <span>{t(article.language === "ru" ? "Russian" : "English")}</span> : null}
          <span className="rounded bg-blue-50 px-2 py-1 text-ink">{t(article.category)}</span>
        </div>
        <h2 className="mt-3 font-serif text-2xl leading-tight tracking-tight text-ink sm:text-3xl">
          <a className="hover:text-electric" href={article.href}>{article.title}</a>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-graphite/72">{article.excerpt}</p>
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
