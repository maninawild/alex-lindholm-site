import { officialCompanyUrl } from "@/data/company-links";
import type { EventItem } from "@/data/events";
import { siteUrl } from "@/lib/site";

export function eventStructuredData(event: EventItem) {
  const page = {
    "@context": "https://schema.org",
    name: event.title,
    description: event.seo.description,
    image: [event.coverImage, ...event.galleryImages].map((path) => `${siteUrl}${path}`),
    ...(event.eventUrl ? { sameAs: event.eventUrl } : {}),
    url: `${siteUrl}/events/${event.slug}`,
  };
  // An undated recap remains a page; never invent a date to qualify for rich results.
  if (!event.date || !Number.isFinite(Date.parse(event.date))) {
    return { ...page, "@type": "WebPage" };
  }
  return {
    ...page,
    "@type": "Event",
    startDate: event.date,
    ...(event.endDate ? { endDate: event.endDate } : {}),
    // EventCompleted is not a supported EventStatusType; past dates express timing.
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place", name: event.location, url: officialCompanyUrl(event.location),
      address: event.address ? { "@type": "PostalAddress", ...event.address } : event.location,
    },
    organizer: event.organizer.split(" × ").map((name) => ({
      "@type": "Organization", name, url: officialCompanyUrl(name),
    })),
    ...(event.talkTitle ? { performer: { "@type": "Person", name: "Alex Lindholm", url: siteUrl } } : {}),
  };
}
