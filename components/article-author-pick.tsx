import type { Locale } from "@/lib/i18n";

export function ArticleAuthorPick({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">
      <span aria-hidden="true">★</span>
      {locale === "ru" ? "Выбор автора" : "Author’s pick"}
    </span>
  );
}
