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
          width: 1200,
          height: 630,
          alt: locale === "ru" ? `${t(event.title)} — Алекс Линдхольм` : `${event.title} with Alex Lindholm`,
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

  const jsonLd = localizedSchema(eventStructuredData(event),locale);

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
              {event.externalUrl ? (
                <ExternalButton href={event.externalUrl} label="MEGATHON site" />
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
              <div className="mt-7 flex flex-wrap gap-2">
                {event.partners.map((partner) =>
                  partner.url ? (
                    <a
                      key={partner.name}
                      href={partner.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-ink/12 px-4 py-2 text-sm text-graphite/78 transition hover:border-electric hover:text-electric"
                    >{partner.name}</a>
                  ) : (
                    <span
                      key={partner.name}
                      className="rounded-full border border-ink/10 px-4 py-2 text-sm text-graphite/62"
                    ><CompanyMentions text={partner.name} /></span>
                  ),
                )}
              </div>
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
      <section className="relative min-h-[78vh] overflow-hidden bg-ink text-bone">
        <Image
          src={event.coverImage}
          alt={locale === "ru" ? `${t(event.title)} — мероприятие` : `${event.title} event`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_24%]"
        />
        <div className="absolute inset-0 bg-ink/42" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,19,26,0.92)_0%,rgba(16,19,26,0.58)_48%,rgba(16,19,26,0.22)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(16,19,26,0.78)_0%,rgba(16,19,26,0.10)_58%,rgba(16,19,26,0.36)_100%)]" />

        <SiteHeader contentLanguage={locale} />

        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-5 pb-12 pt-28 sm:px-8 lg:pb-16">
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-bone/70">
            {event.organizer} · {event.displayDate}
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-medium leading-[1.03] tracking-[-0.035em] text-balance sm:text-6xl">
            {event.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-bone/82"><CompanyMentions text={event.shortDescription} /></p>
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
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              {event.eventUrl ? (
                <ExternalButton href={event.eventUrl} label="Main event link" />
              ) : null}
              {event.linkedInUrl ? (
                <ExternalButton
                  href={event.linkedInUrl}
                  label="Read Alex's LinkedIn recap"
                  primary
                />
              ) : null}
            </div>
          </div>

          <div>
            <p className="text-base leading-7 text-graphite/78"><CompanyMentions text={event.shortDescription} /></p>
            {event.talkTitle ? (
              <p className="mt-5 border-l border-electric/45 pl-4 text-base leading-7 text-graphite/72">
                Talk: “{event.talkTitle}”
                {event.subtitle ? <span className="block">{event.subtitle}</span> : null}
              </p>
            ) : null}
            {event.outcome ? (
              <p className="mt-5 rounded-sm border border-ink/10 bg-paper p-4 text-sm leading-6 text-graphite/72 shadow-quiet">
                {event.outcome}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-bone pb-16 text-ink sm:pb-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
            Photos
          </p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-0.02em] text-balance sm:text-4xl">
            Event moments.
          </h2>

          <div className={`mt-7 grid gap-3 ${event.galleryImages.length > 1 ? "lg:grid-cols-[1.2fr_0.8fr]" : "mx-auto max-w-5xl"}`}>
            <GalleryImage
              src={event.galleryImages[0]}
              alt={locale === "ru" ? `${t(event.title)} — фотография 1` : `${event.title} gallery image 1`}
              className="min-h-[360px] lg:min-h-[580px]"
            />
            {event.galleryImages.length > 1 ? <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {event.galleryImages.slice(1).map((image, index) => (
                <GalleryImage
                  key={image}
                  src={image}
                  alt={locale === "ru" ? `${t(event.title)} — фотография ${index + 2}` : `${event.title} gallery image ${index + 2}`}
                  className="min-h-[220px] lg:min-h-[184px]"
                />
              ))}
            </div> : null}
          </div>
        </div>
      </section>

      <section className="bg-bone pb-20 text-ink">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
              Short Recap
            </p>
            <div className="mt-6 space-y-5 text-base leading-7 text-graphite/78">
              {(event.recap ?? [event.shortDescription]).map((paragraph) => (
                <p key={paragraph}><CompanyMentions text={paragraph} /></p>
              ))}
            </div>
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
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">
              Partners
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {event.partners.map((partner) =>
                partner.url ? (
                  <a
                    key={partner.name}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-ink/12 px-4 py-2 text-sm text-graphite/78 transition hover:border-electric hover:text-electric"
                  >{partner.name}</a>
                ) : (
                  <span
                    key={partner.name}
                    className="rounded-full border border-ink/10 px-4 py-2 text-sm text-graphite/62"
                  ><CompanyMentions text={partner.name} /></span>
                ),
              )}
            </div>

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

function EventFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-graphite/48">
        {label}
      </dt>
      <dd className="mt-2 leading-6 text-graphite/84"><CompanyMentions text={value} /></dd>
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

function GalleryImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-sm bg-ink shadow-quiet ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-[50%_24%]"
      />
    </div>
  );
}
