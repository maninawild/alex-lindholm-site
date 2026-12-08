"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArticleCard } from "@/components/article-card";
import { archivePageSize, articleYear, normalizeSearch, type ArticleSearchEntry } from "@/lib/article-archive-types";
import { translator, type Locale } from "@/lib/i18n";

const indexes = new Map<Locale, Promise<ArticleSearchEntry[]>>();

function loadIndex(locale: Locale) {
  const cached = indexes.get(locale);
  if (cached) return cached;
  const request = fetch(`/api/article-search/${locale}`)
    .then((response) => {
      if (!response.ok) throw new Error("Article search index unavailable");
      return response.json() as Promise<ArticleSearchEntry[]>;
    })
    .catch((error: unknown) => {
      indexes.delete(locale);
      throw error;
    });
  indexes.set(locale, request);
  return request;
}

type SearchLanguage = Locale | "all";

export function ArticleLibrary({
  locale, tags, years, children,
}: {
  locale: Locale;
  tags: string[];
  years: string[];
  children: ReactNode;
}) {
  const t = translator(locale);
  const ru = locale === "ru";
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<SearchLanguage>(locale);
  const [tag, setTag] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Partial<Record<SearchLanguage, ArticleSearchEntry[]>>>({});
  const [failedLanguage, setFailedLanguage] = useState<SearchLanguage>();
  const [attempt, setAttempt] = useState(0);
  const normalizedQuery = normalizeSearch(query);
  const filtering = Boolean(normalizedQuery || tag || year || language !== locale);

  useEffect(() => {
    if (!filtering) return;
    let active = true;
    const languages: Locale[] = language === "all" ? ["en", "ru"] : [language];
    Promise.all(languages.map(loadIndex))
      .then((lists) => {
        if (!active) return;
        const entries = lists.flat();
        if (language === "all") {
          entries.sort((a, b) => Date.parse(b.date ?? "") - Date.parse(a.date ?? ""));
        }
        setData((current) => ({ ...current, [language]: entries }));
        setFailedLanguage(undefined);
      })
      .catch(() => { if (active) setFailedLanguage(language); });
    return () => { active = false; };
  }, [filtering, language, attempt]);

  const entries = data[language];
  const matches = useMemo(() => {
    if (!entries) return [];
    const translate = translator(locale);
    const words = normalizedQuery ? normalizedQuery.split(" ") : [];
    return entries.filter((article) => {
      if (year && articleYear(article) !== year) return false;
      if (tag && article.category !== tag && !article.tags.includes(tag)) return false;
      if (words.length === 0) return true;
      const metadata = normalizeSearch([
        article.title, article.excerpt, article.category, translate(article.category), article.source,
        ...article.tags, ...article.tags.map(translate),
      ].join(" "));
      return words.every((word) => metadata.includes(word) || article.bodyText.includes(word));
    });
  }, [entries, normalizedQuery, tag, year, locale]);

  const control = "min-h-11 w-full rounded-md border border-ink/15 bg-white px-3 text-sm text-ink focus:border-electric";
  const button = "rounded-md border border-ink/15 px-3 py-2 text-sm disabled:opacity-40";
  const pageCount = Math.max(1, Math.ceil(matches.length / archivePageSize));
  const results = matches.slice((page - 1) * archivePageSize, page * archivePageSize);

  return (
    <section className="bg-bone pb-20 text-ink">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-3 border-y border-ink/10 bg-white py-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.25fr_0.75fr]">
          <div className="grid gap-1 text-sm">
            <label htmlFor="archive-search">{t("Search articles")}</label>
            <input id="archive-search" type="search" value={query} className={control}
              placeholder={ru ? "Заголовок или текст статьи" : "Title or article text"}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </div>
          <div className="grid gap-1 text-sm">
            <label htmlFor="archive-language">{ru ? "Язык" : "Language"}</label>
            <select id="archive-language" className={control} value={language}
              onChange={(event) => { setLanguage(event.target.value as SearchLanguage); setPage(1); }}>
              <option value="all">{ru ? "Все языки" : "All languages"}</option>
              <option value="en">{t("English")}</option>
              <option value="ru">{t("Russian")}</option>
            </select>
          </div>
          <div className="grid gap-1 text-sm">
            <label htmlFor="archive-topic">{ru ? "Тема" : "Topic"}</label>
            <select id="archive-topic" className={control} value={tag}
              onChange={(event) => { setTag(event.target.value); setPage(1); }}>
              <option value="">{t("All topics")}</option>
              {tags.map((topic) => <option key={topic} value={topic}>{t(topic)}</option>)}
            </select>
          </div>
          <div className="grid gap-1 text-sm">
            <label htmlFor="archive-year">{ru ? "Год" : "Year"}</label>
            <select id="archive-year" className={control} value={year}
              onChange={(event) => { setYear(event.target.value); setPage(1); }}>
              <option value="">{ru ? "Все годы" : "All years"}</option>
              {years.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        </div>

        <div hidden={filtering}>{children}</div>

        {filtering && (
          <div className="mt-8">
            {entries ? (
              <>
                <p role="status" className="text-sm text-graphite/72">
                  {ru ? `Найдено: ${matches.length}` : `${matches.length} results`}
                </p>
                {results.length > 0 ? (
                  <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {results.map((article) => <ArticleCard key={article.slug} article={article} locale={locale} />)}
                  </div>
                ) : <p className="mt-4">{t("No articles match these filters.")}</p>}
                {pageCount > 1 && (
                  <nav className="mt-6 flex items-center gap-3" aria-label={ru ? "Страницы результатов" : "Result pages"}>
                    <button className={button} disabled={page === 1} onClick={() => setPage(page - 1)}>{ru ? "Назад" : "Previous"}</button>
                    <span>{page} / {pageCount}</span>
                    <button className={button} disabled={page === pageCount} onClick={() => setPage(page + 1)}>{ru ? "Далее" : "Next"}</button>
                  </nav>
                )}
              </>
            ) : failedLanguage === language ? (
              <div role="status">
                <p>{ru ? "Поиск временно недоступен." : "Search is temporarily unavailable."}</p>
                <button className={button} onClick={() => { setFailedLanguage(undefined); setAttempt(attempt + 1); }}>
                  {ru ? "Повторить" : "Retry"}
                </button>
              </div>
            ) : <p role="status">{ru ? "Загружаем поиск…" : "Loading search…"}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
