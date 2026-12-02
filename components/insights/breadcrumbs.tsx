import { linkBrandMentions } from "@/lib/brand-links";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumbs({ items, locale = "en" }: { items: BreadcrumbItem[]; locale?: Locale }) {
  return linkBrandMentions((
    <nav aria-label={locale === "ru" ? "Навигационная цепочка" : "Breadcrumb"} className="text-sm text-graphite/62">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link className="transition hover:text-electric" href={item.href}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  ));
}
