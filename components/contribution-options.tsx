import { privateContactConfigured } from "@/lib/alex-os/contact-intake";
import type { Locale } from "@/lib/i18n";
import { ContactNoteForm } from "./contact-note-form";

const paypal = "https://www.paypal.com/paypalme/axlind";
const whatsapp = "https://wa.me/message/4OIGQ3FHUZQSD1";

export function ContributionOptions({ language, grant = false }: { language: Locale; grant?: boolean }) {
  const ru = language === "ru";
  const request = grant
    ? ru ? "Хочу поддержать грант Ани Тишинской. Как перевести деньги без PayPal?" : "I’d like to support the Anya Tishinskaya Grant. How can I transfer funds without PayPal?"
    : ru ? "Хочу поддержать одну из инициатив. Как сделать перевод без PayPal?" : "I’d like to support an initiative. How can I transfer funds without PayPal?";
  return (
    <div className="grid items-start gap-6 text-left md:grid-cols-2">
      <div className="border-t border-blue-700 pt-5">
        <h3 className="text-xl font-semibold text-ink">{ru ? "Перевод через PayPal" : "Give with PayPal"}</h3>
        <p className="mt-2 text-base leading-7 text-graphite/80">
          {grant
            ? ru ? "В комментарии укажите «Грант Ани Тишинской»." : "Use “Anya Tishinskaya Grant” as the payment note."
            : ru ? "В комментарии к переводу укажите название инициативы." : "Name the initiative in the payment note."}
        </p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {[25, 50, 100, null].map(amount => (
            <a key={amount ?? "other"} target="_blank" rel="noopener noreferrer"
              href={`${paypal}${amount ? "/" + amount + "EUR" : ""}?country.x=IL&locale.x=en_US`}
              aria-label={`PayPal · ${amount ? "€" + amount : ru ? "Другая сумма" : "Other amount"}`}
              className={`inline-flex min-h-12 items-center justify-center rounded-lg px-2 font-semibold ${amount ? "bg-electric text-white hover:bg-blue-700" : "col-span-3 border border-ink/20 text-ink hover:border-electric"}`}>
              {amount ? `€${amount}` : ru ? "Другая сумма ↗" : "Other amount ↗"}
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-blue-700 pt-5">
        <h3 className="text-xl font-semibold text-ink">{ru ? "Без PayPal" : "Without PayPal"}</h3>
        <p className="mt-2 text-base leading-7 text-graphite/80">
          {ru ? "Уточните реквизиты у Алекса. Запрос не списывает деньги." : "Ask Alex for transfer details. You won’t be charged."}
        </p>
        {privateContactConfigured() && (
          <details className="group mt-5">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-lg border border-blue-700 bg-white px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50">
              {ru ? "Запросить реквизиты" : "Request transfer details"}
              <span aria-hidden="true" className="text-xl group-open:rotate-45">+</span>
            </summary>
            <ContactNoteForm locale={language} transferRequest={request} metricsEnabled={process.env.SITE_METRICS_ENABLED === "true"} />
          </details>
        )}
        <a className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-blue-700 underline underline-offset-4" href={whatsapp} target="_blank" rel="noopener noreferrer">
          {ru ? "Уточнить в WhatsApp ↗" : "Ask on WhatsApp ↗"}
        </a>
      </div>
    </div>
  );
}
