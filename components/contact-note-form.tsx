"use client";

import { translator, type Locale } from "@/lib/i18n";
import { recordIntent } from "@/lib/metrics/client";
import { useState, type FormEvent } from "react";

// Acknowledge a private intake only when the server confirms the stored enquiry.
export function ContactNoteForm({ metricsEnabled = false, locale = "en", transferRequest }: { metricsEnabled?: boolean; locale?: Locale; transferRequest?: string }) {
  const t = translator(locale);
  const ru = locale === "ru";
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  async function submitNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const message = String(form.get("message") || "").trim();
    setPending(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message, intent: String(form.get("intent") || ""), website: String(form.get("website") || "") }) });
      const result = await response.json();
      if (!response.ok || result.accepted !== true) throw new Error(result.error || t("Sending failed."));
      setStatus(t(result.delivery === "private-inbox" ? "Your message has been received in Alex’s private inbox." : "Accepted for sending. This does not yet confirm inbox delivery."));
    } catch {
      recordIntent(metricsEnabled, "contact_submit_error");
      setStatus(t("Sending could not be confirmed. Please try again."));
    } finally { setPending(false); }
  }
  const fieldClass = "mt-2 block w-full rounded-none border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-base text-ink placeholder:text-graphite/75 focus:outline-none focus:ring-2 focus:ring-electric focus:ring-offset-4";
  return <form lang={locale} onInvalidCapture={(event) => { const field = event.target as HTMLInputElement; if (field.setCustomValidity) field.setCustomValidity(locale === "ru" ? (field.validity.typeMismatch ? "Введите корректный адрес электронной почты." : "Пожалуйста, заполните это поле.") : ""); }} onInputCapture={(event) => { const field=event.target as HTMLInputElement; field.setCustomValidity?.(""); }} onSubmit={submitNote} className="min-w-0 rounded-sm border border-ink/10 bg-white p-5 sm:p-7" aria-label={t("Write Alex a note")}>
    <label className="hidden" aria-hidden="true">{t("Website")}<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="block text-sm font-medium">{t("Your name")}<input name="name" autoComplete="name" placeholder={transferRequest ? undefined : t("The human, not regalia")} maxLength={100} required className={fieldClass} /></label>
      <label className="block text-sm font-medium">{t("Your email")}<input name="email" type="email" autoComplete="email" placeholder={transferRequest ? undefined : t("Where my reply should land")} maxLength={254} required className={fieldClass} /></label>
    </div>
    {transferRequest ? <input type="hidden" name="intent" value="Contribution enquiry" /> : <label className="mt-6 block text-sm font-medium">{t("What brings you here? ")}<span className="font-normal text-graphite/75">{t("(optional)")}</span><select name="intent" defaultValue="" className={fieldClass}><option value="">{t("Choose, or just write below")}</option><option value="A role or contract">{t("A role or contract")}</option><option value="A consultation">{t("A consultation")}</option><option value="A partnership">{t("A partnership")}</option><option value="A speaking invitation">{t("A speaking invitation")}</option><option value="Something else">{t("Something else")}</option></select></label>}
    <label className="mt-6 block text-sm font-medium">{transferRequest ? (ru ? "Запрос и название инициативы" : "Your request and initiative name") : t("A little context")}<textarea name="message" defaultValue={transferRequest} placeholder={transferRequest ? undefined : t("What are you working on, and where could I help?")} maxLength={3000} required rows={4} className={`${fieldClass} resize-y`} /></label>
    <p className="mt-5 text-xs leading-5 text-graphite/75">{t("Your details are used to reply to this enquiry and stored in Alex’s private inbox. Notifications may use Telegram; email sending, when enabled, is processed by Resend. Please leave sensitive information out of this form.")}</p>
    <button disabled={pending} type="submit" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-md bg-electric px-6 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">{pending ? t("Sending…") : transferRequest ? (ru ? "Отправить запрос" : "Send request") : t("Send a note ↗")}</button>
    <p role="status" aria-live="polite" className="mt-4 text-sm leading-6 text-graphite/75">{status}</p>
  </form>;
}
