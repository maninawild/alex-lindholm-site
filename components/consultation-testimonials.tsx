import { linkBrandMentions } from "@/lib/brand-links";
import { translator, type Locale } from "@/lib/i18n";
import { testimonials, type Testimonial } from "@/data/testimonials";

const approvedNames = ["Elizabeth Shishlakova", "Katerina Sviridova", "Valery"] as const;

const consultationTestimonials = approvedNames.map((name) => {
  const testimonial = testimonials.find((item) => item.name === name);

  if (!testimonial) {
    throw new Error(`Missing approved consultation testimonial: ${name}`);
  }

  return testimonial;
});

export function ConsultationTestimonials({
  dark = false,
  locale = "en",
  stacked = false,
  limit = 3,
}: {
  dark?: boolean;
  locale?: Locale;
  stacked?: boolean;
  limit?: 2 | 3;
}) {
  const t = translator(locale);
  return linkBrandMentions((
    <div className={`grid gap-3 ${dark || stacked ? "" : limit === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {consultationTestimonials.slice(0, limit).map((testimonial: Testimonial) => (
        <figure
          className={
            dark
              ? "rounded-md border border-white/14 bg-white/5 p-4"
              : "rounded-sm border border-ink/10 bg-white p-5 shadow-quiet"
          }
          key={testimonial.name}
        >
          <blockquote className={dark ? "text-sm leading-6 text-white/78" : "text-sm leading-6 text-graphite/76"}>
            “{t(testimonial.quote)}”
            {locale === "ru" ? <span className="mt-2 block text-sm text-graphite/65">Перевод опубликованного отзыва</span> : null}
          </blockquote>
          <figcaption className={dark ? "mt-4 border-t border-white/12 pt-3" : "mt-4 border-t border-ink/8 pt-3"}>
            <p className={dark ? "text-sm font-semibold text-white" : "text-sm font-semibold text-ink"}>
              {testimonial.name}
            </p>
            <p className={dark ? "mt-1 text-xs leading-5 text-white/52" : "mt-1 text-xs leading-5 text-graphite/58"}>
              {t(testimonial.role)}
            </p>
          </figcaption>
        </figure>
      ))}
    </div>
  ));
}
