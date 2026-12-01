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
  limit = 3,
}: {
  dark?: boolean;
  limit?: 2 | 3;
}) {
  return (
    <div className={`grid gap-3 ${dark ? "" : limit === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2"}`}>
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
            “{testimonial.quote}”
          </blockquote>
          <figcaption className={dark ? "mt-4 border-t border-white/12 pt-3" : "mt-4 border-t border-ink/8 pt-3"}>
            <p className={dark ? "text-sm font-semibold text-white" : "text-sm font-semibold text-ink"}>
              {testimonial.name}
            </p>
            <p className={dark ? "mt-1 text-xs leading-5 text-white/52" : "mt-1 text-xs leading-5 text-graphite/58"}>
              {testimonial.role}
            </p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
