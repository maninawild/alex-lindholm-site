import { notFound, permanentRedirect } from "next/navigation";
import { ArticlesContent } from "@/components/articles-content";
import { archiveHref } from "@/lib/article-archive-types";
import { getArchivePageCount } from "@/lib/article-archive";
import type { Locale } from "@/lib/i18n";

type PageProps = { params: Promise<{ page: string }> };

export function articleArchivePage(locale: Locale) {
  function generateStaticParams() {
    return Array.from({ length: getArchivePageCount(locale) }, (_, index) => ({
      page: String(index + 1),
    }));
  }

  async function getPage({ params }: PageProps) {
    const { page: value } = await params;
    if (!/^[1-9]\d*$/.test(value)) notFound();
    const page = Number(value);
    if (page > getArchivePageCount(locale)) notFound();
    if (page === 1) permanentRedirect(archiveHref(locale));
    return page;
  }

  return {
    generateStaticParams,
    async generateMetadata(props: PageProps) {
      const page = await getPage(props);
      const path = archiveHref(locale, page);
      const paired = page <= getArchivePageCount("en") && page <= getArchivePageCount("ru");
      return {
        title: locale === "ru" ? `Статьи — страница ${page}` : `Articles — page ${page}`,
        alternates: {
          canonical: path,
          ...(paired ? { languages: { en: archiveHref("en", page), ru: archiveHref("ru", page) } } : {}),
        },
      };
    },
    async Page(props: PageProps) {
      return <ArticlesContent locale={locale} page={await getPage(props)} />;
    },
  };
}
