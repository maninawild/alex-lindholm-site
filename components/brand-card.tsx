import Image from "next/image";
import type { Locale } from "@/lib/i18n";

export function BrandCard({ name, src, href, dark, compact, locale }: {
  name: string;
  src: string;
  href: string;
  dark?: boolean;
  compact?: boolean;
  locale: Locale;
}) {
  return (
    <a
      data-brand={name}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={locale === "ru" ? `Открыть сайт ${name}` : `Open ${name} website`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-md border border-ink/15 bg-white text-ink transition hover:border-electric focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
    >
      <span className={`flex items-center justify-center px-4 ${compact ? "h-20" : "h-24"} ${dark ? "bg-ink" : ""}`}>
        <span className={`relative w-full max-w-[174px] ${compact ? "h-[60px]" : "h-[76px]"}`}>
          <Image
            src={src}
            alt=""
            fill
            unoptimized={src.endsWith(".svg")}
            sizes="174px"
            className="object-contain"
          />
        </span>
      </span>
      <span className="flex flex-1 items-center justify-between gap-1 border-t border-ink/10 px-3 py-2.5 text-sm font-medium leading-5 group-hover:text-electric">
        <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
        <span aria-hidden="true" className="text-electric">↗</span>
      </span>
    </a>
  );
}
