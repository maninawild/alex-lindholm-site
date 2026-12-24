import Image from "next/image";
import { SectionHeader } from "@/components/section-header";
import { jeventsHistory } from "@/data/jevents-history";
import type { Locale } from "@/lib/i18n";

export function HistoricalSpeaking({ locale }: { locale: Locale }) {
  const ru = locale === "ru";
  return (
    <section className="section bg-bone" id="earlier-community-work">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader
          eyebrow={ru ? "Публикации JEvents" : "From JEvents"}
          title={ru ? "Лекции и общественные проекты, 2015–2018" : "Lectures and community programs, 2015–2018"}
        />
        <div className="mt-9 grid gap-x-8 lg:grid-cols-2">
          {jeventsHistory.map((item) => (
            <article
              className="grid grid-cols-[5.5rem_1fr] gap-4 border-t border-ink/10 py-5 sm:grid-cols-[7rem_1fr]"
              key={item.sourceUrl}
            >
              {item.image ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-ink/5">
                  <Image
                    alt={`Материал JEvents: ${item.title}`}
                    className="object-contain"
                    fill
                    sizes="(min-width: 640px) 112px, 88px"
                    src={item.image}
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-sm bg-ink/[0.035] text-xs font-medium text-graphite/48">
                  {item.year}
                </div>
              )}
              <div>
                <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-copper">
                  {item.year}
                </p>
                <h3 className="mt-2 text-base font-semibold leading-6 text-ink" lang="ru">
                  {item.title}
                </h3>
                {!ru ? <p className="mt-2 text-sm leading-6 text-graphite/68">
                  {item.description}
                </p> : null}
                <a
                  className="mt-3 inline-flex text-sm font-medium text-ink underline decoration-ink/25 underline-offset-4 transition hover:decoration-ink"
                  href={item.sourceUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {ru ? "На JEvents →" : "On JEvents →"}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
