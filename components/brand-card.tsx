import Image from "next/image";
import type { Locale } from "@/lib/i18n";

// These square exports have wide white margins around the actual wordmarks.
// Limit the visible canvas without changing the registered files or stretching the marks.
const wideMarks = new Set([
  "/media/logos/evi-safety-technology.jpg",
  "/media/logos/yes-delft.jpg",
]);

export function BrandCard({ name, src, href, dark, compact, locale }: {
  name: string;
  src: string;
  href: string;
  dark?: boolean;
  compact?: boolean;
  locale: Locale;
}) {
  const wide = wideMarks.has(src);
  const square = src === "/media/logos/hsd-security-delta.jpg";
  return (
    <a
      data-brand={name}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={locale === "ru" ? `Открыть сайт ${name}` : `Open ${name} website`}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-md border border-ink/15 bg-white text-ink transition-colors hover:border-electric focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
    >
      <span className={`flex items-center justify-center overflow-hidden ${compact ? "h-20 px-4" : "h-24 px-3 sm:h-28"} ${dark ? "bg-ink" : ""}`}>
        <span className={`relative w-full ${wide ? "aspect-square max-w-[218px] shrink-0" : square ? "aspect-square max-w-[160px] shrink-0" : compact ? "h-[60px] max-w-[174px]" : "h-[72px] max-w-[168px]"}`}>
          <Image
            src={src}
            alt=""
            fill
            unoptimized={src.endsWith(".svg")}
            sizes={wide ? "218px" : "174px"}
            className="object-contain"
          />
        </span>
      </span>
      <span className={compact
        ? "flex flex-1 items-center justify-between gap-1 border-t border-ink/10 px-3 py-2.5 text-sm font-medium leading-5 group-hover:text-electric"
        : "absolute inset-0 flex items-center justify-center gap-1 bg-white/95 px-2 text-center text-sm font-medium leading-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"}
      >
        <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
        <span aria-hidden="true" className="text-electric">↗</span>
      </span>
    </a>
  );
}
