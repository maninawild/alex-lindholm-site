import { eventMedia, partnerMarks } from "@/data/event-media";
import { BrandCard } from "@/components/brand-card";
import type { EventItem } from "@/data/events";
import { linkBrandMentions } from "@/lib/brand-links";
import { translator, type Locale } from "@/lib/i18n";
import { localizeTree } from "@/lib/i18n/tree";
import { localizedSchema } from "@/lib/i18n/schema";
import { CompanyMentions } from "@/components/company-mentions";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { events, getEventBySlug, inviteAlexUrl } from "@/data/events";
import { SiteHeader } from "@/components/site-header";
import { eventStructuredData } from "@/lib/event-structured-data";

type EventPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return events.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({
  params,
  locale = "en",
}: EventPageProps & {locale?:Locale}): Promise<Metadata> {
  const t = translator(locale);
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    return {};
  }

  const path = `/events/${event.slug}`;
  const cover = eventMedia[event.coverImage];

  return {
    title: t(event.seo.title),
    description: t(event.seo.description),
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: `${t(event.seo.title)} | Alex Lindholm`,
      description: t(event.seo.description),
      url: path,
      siteName: "Alex Lindholm",
      type: "article",
      images: [
        {
          url: event.coverImage,
          width: cover.width,
          height: cover.height,
          alt: cover[locale],
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t(event.seo.title),
      description: t(event.seo.description),
      images: [event.coverImage],
    },
  };
}

export async function EventPage({ params, locale="en" }: EventPageProps & {locale?: Locale}) {
  const t = translator(locale);
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const cover = eventMedia[event.coverImage];
  const jsonLd = localizedSchema({
    ...eventStructuredData(event),
    ...(locale === "ru" && event.title !== t(event.title) ? { alternateName: event.title } : {}),
  }, locale);
  const recap = event.recap?.filter((paragraph) => paragraph !== event.shortDescription) ?? [];

  if (event.status === "upcoming") {
    return linkBrandMentions(localizeTree((
      <main lang={locale} className="bg-bone text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <section className="relative min-h-[70vh] overflow-hidden bg-ink text-bone">
          <Image
            src={event.coverImage}
            alt={locale === "ru" ? `${t(event.title)} — мероприятие` : `${event.title} event`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_50%]"
          />
          <div className="absolute inset-0 bg-ink/44" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,19,26,0.88)_0%,rgba(16,19,26,0.58)_52%,rgba(16,19,26,0.18)_100%)]" />

          <SiteHeader contentLanguage={locale} />

          <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-end px-5 pb-12 pt-28 sm:px-8 lg:pb-16">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-bone/72">
              Upcoming · {event.displayDate}
            </p>
            <h1 className="mt-5 max-w-3xl text-5xl font-medium leading-[1.02] tracking-[-0.04em] text-balance sm:text-7xl">
              {event.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-bone/82"><CompanyMentions text={event.shortDescription} /></p>
            <div className="mt-8 flex flex-wrap gap-3">
              {event.eventUrl ? (
                <ExternalButton href={event.eventUrl} label="Open event page" primary />
              ) : null}
            </div>
          </div>
        </section>

        <section className="bg-bone py-12 text-ink sm:py-14">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            <div>
              <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
                Event Details
              </p>
              <dl className="mt-6 grid gap-4 border-y border-ink/10 py-5 text-sm sm:grid-cols-2">
                <EventFact label="Date" value={event.displayDate} />
                <EventFact label="Location" value={event.location} />
                <EventFact label="Role" value={event.role} />
                <EventFact label="Organizer" value={event.organizer} />
                {event.format ? <EventFact label="Format" value={event.format} /> : null}
              </dl>
            </div>

            <div>
              <p className="text-base leading-7 text-graphite/78"><CompanyMentions text={event.shortDescription} /></p>
              <p className="mt-5 inline-flex rounded-full border border-electric/25 bg-electric/5 px-4 py-2 text-sm font-medium text-electric">
                Part of Amsterdam Tech Week
              </p>
              <EventPartners event={event} locale={locale} />
              <div className="mt-8 flex flex-wrap gap-3">
                {event.eventUrl ? (
                  <ExternalButton href={event.eventUrl} label="Open event page" primary />
                ) : null}
                <a
                  href={inviteAlexUrl}
                  className="inline-flex min-h-11 items-center justify-center gap-3 rounded-md border border-ink/15 px-5 text-sm font-medium text-ink transition duration-300 hover:border-electric hover:bg-electric/5"
                >
                  <span>Invite Alex</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    ), t));
  }

  return linkBrandMentions(localizeTree((
    <main lang={locale} className="bg-bone text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader contentLanguage={locale} transparentAtTop={false} />
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 pt-28 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:pt-36">
        <div>
          <p className="text-sm font-medium tracking-wide text-copper">
            <time dateTime={event.date || undefined}>{event.displayDate}</time> · {event.role}
          </p>
          <h1 className="mt-4 text-4xl font-medium leading-[1.06] tracking-[-0.035em] text-balance sm:text-5xl xl:text-6xl">
            {event.title}
          </h1>
          <p className="mt-5 text-lg leading-8 text-graphite/85"><CompanyMentions text={event.shortDescription} /></p>
          <p className="mt-5 font-medium text-electric [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center"><CompanyMentions text={event.organizer} /></p>
          {locale === "ru" && event.title !== t(event.title) && (
            <OriginalEventTitle name={event.title} />
          )}
        </div>
        <figure>
          <a className="block cursor-zoom-in" href={event.coverImage} target="_blank" rel="noopener noreferrer">
            <Image
              src={event.coverImage}
              alt={cover[locale]}
              width={cover.width}
              height={cover.height}
              priority
              sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 100vw"
              className="mx-auto h-auto max-h-[34rem] w-full rounded-sm object-contain"
            />
          </a>
          {event.photoReport && (
            <figcaption className="bg-white text-sm text-graphite">
              <a href={event.photoReport.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-electric underline underline-offset-4">
                {locale === "ru" ? "Фото и репортаж" : "Photo and full report"} · {event.photoReport.name}
                <span aria-hidden="true">↗</span>
              </a>
            </figcaption>
          )}
        </figure>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <h2 className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
          Event Details
        </h2>
        <dl className="mt-4 grid grid-cols-2 gap-5 border-y border-ink/15 py-5 text-sm lg:grid-cols-4">
          <EventFact label="Date" value={event.displayDate} />
          <EventFact label="Location" value={event.location} />
          <EventFact label="Role" value={event.role} />
          <EventFact label="Organizer" value={event.organizer} />
        </dl>
        <EventPartners event={event} locale={locale} />
        <div className="mt-6 flex flex-wrap gap-3">
          {event.eventUrl && <ExternalButton href={event.eventUrl} label="Main event link" />}
          {event.linkedInUrl && (
            <ExternalButton href={event.linkedInUrl} label="Read Alex's LinkedIn recap" primary />
          )}
        </div>
        {event.talkTitle && (
          <p className="mt-6 border-l border-electric/45 pl-4 text-base leading-7 text-graphite/80">
            {locale === "ru" ? `Выступление «${t(event.talkTitle)}»` : `Talk — ${event.talkTitle}`}
            {event.subtitle ? <span className="block">{event.subtitle}</span> : null}
          </p>
        )}
        {event.outcome && (
          <p className="mt-6 rounded-sm border border-ink/10 bg-paper p-4 text-sm leading-6 text-graphite/80">
            {event.outcome}
          </p>
        )}
      </section>

      {event.galleryImages.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
          <h2 className="text-3xl font-medium tracking-[-0.02em]">Photos</h2>
          <div className="mt-6 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {event.galleryImages.map((src) => {
              const media = eventMedia[src];
              return (
                <figure key={src}>
                  <a className="block cursor-zoom-in" href={src} target="_blank" rel="noopener noreferrer">
                    <Image
                      src={src}
                      alt={media[locale]}
                      width={media.width}
                      height={media.height}
                      sizes="(min-width: 1280px) 392px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                      className="h-auto w-full rounded-sm"
                    />
                  </a>
                  <figcaption className="bg-white pt-2 text-sm leading-5 text-graphite/80">{media[locale]}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      <section className="bg-bone pb-20 text-ink">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
              Short Recap
            </p>
            {recap.length > 0 && (
              <div className="mt-6 space-y-5 text-base leading-7 text-graphite/78">
                {recap.map((paragraph) => (
                  <p key={paragraph}><CompanyMentions text={paragraph} /></p>
                ))}
              </div>
            )}
            {event.keyThemes && event.keyThemes.length > 0 ? (
              <ul className="mt-7 grid gap-3 text-sm leading-6 text-graphite/70">
                {event.keyThemes.slice(0, 5).map((theme) => (
                  <li className="flex gap-3" key={theme}>
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
                    <span>{theme}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            {event.speakers && event.speakers.length > 0 ? (
              <div className="mt-10">
                <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
                  Speakers
                </p>
                <div className="mt-5 grid gap-3">
                  {event.speakers.map((speaker) => (
                    <article
                      key={speaker.name}
                      className="rounded-sm border border-ink/8 bg-paper p-4 shadow-quiet"
                    >
                      <h2 className="text-base font-semibold tracking-[-0.01em]">
                        {speaker.name}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-graphite/64"><CompanyMentions text={speaker.role} /></p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-10 rounded-sm border border-ink/10 bg-paper p-6 shadow-quiet">
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                Want to host a session with Alex?
              </h2>
              <a
                href={inviteAlexUrl}
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-3 rounded-md border border-electric bg-electric px-5 text-sm font-medium text-bone transition duration-300 hover:bg-blue-700"
              >
                <span>Invite Alex</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  ), t));
}

// Keep the original event name searchable alongside the localized headline.
function OriginalEventTitle({ name }: { name: string }) {
  return <p className="mt-3 text-sm text-graphite/75" lang="en">{name}</p>;
}

function EventFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-graphite/75">
        {label}
      </dt>
      <dd className="mt-2 leading-6 text-graphite/84 [overflow-wrap:anywhere]"><CompanyMentions text={value} /></dd>
    </div>
  );
}

function ExternalButton({
  href,
  label,
  primary = false,
}: {
  href: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-3 rounded-md border px-5 text-sm font-medium transition duration-300 ${
        primary
          ? "border-electric bg-electric text-bone hover:bg-blue-700"
          : "border-ink/15 text-ink hover:border-electric hover:bg-electric/5"
      }`}
    >
      <span>{label}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function EventPartners({ event, locale }: { event: EventItem; locale: Locale }) {
  if (!event.partners.length) return null;
  return (
    <section className="mt-8" aria-labelledby="event-partners">
      <h2 id="event-partners" className="text-xl font-medium">
        {locale === "ru" ? "Партнёры" : "Partners"}
      </h2>
      <div className={`mt-4 grid grid-cols-2 gap-3 ${event.partners.length === 4 ? "md:grid-cols-4" : event.partners.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-5"}`}>
        {event.partners.map(({ name, url }) => {
          const mark = partnerMarks[name];
          return (
            <BrandCard
              key={name}
              name={name}
              href={url}
              src={`/media/partners/${mark.file}`}
              dark={mark.dark}
              locale={locale}
              compact
            />
          );
        })}
      </div>
    </section>
  );
}
