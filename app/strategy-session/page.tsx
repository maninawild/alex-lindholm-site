import type { Metadata } from "next";
import { ArrowLink } from "@/components/arrow-link";
import { ConsultationTestimonials } from "@/components/consultation-testimonials";
import { SiteHeader } from "@/components/site-header";
import { baseUrl, profileLinks } from "@/data/seo-pages";

const pageUrl = `${baseUrl}/strategy-session`;

export const metadata: Metadata = {
  title: "Paid Strategy Session for Founders & Investors",
  description:
    "A focused 60-minute paid consultation for founders and investors making venture, fundraising, Startup Visa, financing or investment decisions.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Paid Strategy Session for Founders & Investors",
    description:
      "A focused 60-minute consultation to clarify a decision, test assumptions and define practical next steps.",
    url: pageUrl,
    type: "website",
  },
};

const audiences = [
  "Startup founders who need an external view on strategy, positioning or a difficult decision.",
  "Founders preparing to raise, improve investor readiness or identify realistic financing routes.",
  "Founders navigating the Dutch Startup Visa, facilitator selection or relocation strategy.",
  "Founders and investors looking for financing or investment opportunities.",
  "Investors evaluating opportunities from venture and startup investments to more conservative contracted real-estate investments.",
];

const discussionTopics = [
  "Business model, market positioning and the decision in front of you",
  "Fundraising strategy, investor readiness and financing options",
  "Startup Visa fit, facilitator approach and practical next steps",
  "A venture or startup investment opportunity you are considering",
  "How to assess a contracted real-estate opportunity and the questions that still need answers",
];

const outcomes = [
  "A clearer decision and the assumptions behind it",
  "The most important risks, gaps and questions to investigate",
  "A practical sequence of next steps after the call",
];

export default function StrategySessionPage() {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "60-minute Strategy Session with Alex Lindholm",
    description: metadata.description,
    url: pageUrl,
    provider: { "@id": `${baseUrl}/#alex-lindholm` },
    offers: { "@type": "Offer", price: "100", priceCurrency: "EUR", url: profileLinks.consultation },
  };

  return (
    <main className="bg-bone pt-20 text-ink sm:pt-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <SiteHeader transparentAtTop={false} contentLanguage="en" />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.7fr] lg:items-start lg:pt-14">
        <div>
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">Paid consultation</p>
          <h1 className="mt-5 max-w-4xl text-4xl font-medium leading-[1.06] tracking-[-0.03em] text-balance sm:text-6xl">
            A focused Strategy Session for founders and investors.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite/76">
            Bring one concrete decision, opportunity or difficult set of options. In 60 minutes, we will challenge the assumptions, clarify the trade-offs and define practical next steps.
          </p>
        </div>

        <aside className="rounded-sm border border-ink/10 bg-white p-6 shadow-quiet sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-copper">60 minutes</p>
          <p className="mt-3 text-4xl font-medium tracking-[-0.03em]">€100</p>
          <p className="mt-3 text-sm leading-6 text-graphite/70">
            This is a paid consultation. Payment is completed before the call through the booking flow.
          </p>
          <div className="mt-6">
            <ArrowLink href={profileLinks.consultation} label="Book & pay for the session" />
          </div>
          <p className="mt-4 text-xs leading-5 text-graphite/55">
            The session offers strategic perspective, not legal, tax or regulated investment advice.
          </p>
        </aside>
      </section>

      <section className="border-y border-ink/10 bg-white/50 py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">Who it is for</p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.02em]">Useful when the decision is real and specific.</h2>
            <ul className="mt-7 space-y-4 text-base leading-7 text-graphite/76">
              {audiences.map((item) => <li className="border-l border-ink/12 pl-4" key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">What we can discuss</p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.02em]">One hour, centered on your situation.</h2>
            <ul className="mt-7 space-y-4 text-base leading-7 text-graphite/76">
              {discussionTopics.map((item) => <li className="border-l border-ink/12 pl-4" key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr] lg:items-start">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">What you leave with</p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.02em]">Clarity you can act on.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {outcomes.map((item) => <p className="rounded-sm border border-ink/10 bg-white p-5 text-sm leading-6 shadow-quiet" key={item}>{item}</p>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="border-t border-ink/10 pt-12">
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-copper">Selected feedback</p>
          <h2 className="mb-7 mt-4 text-3xl font-medium tracking-[-0.02em]">From founders and clients.</h2>
          <ConsultationTestimonials />
        </div>
      </section>

      <section className="bg-ink px-5 py-14 text-white sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-white/55">60 minutes · €100 · paid before the call</p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.02em]">Bring the decision that matters now.</h2>
          </div>
          <ArrowLink href={profileLinks.consultation} label="Book & pay" variant="light" />
        </div>
      </section>
    </main>
  );
}
