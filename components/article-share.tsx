"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

export function ArticleShare({ title, url, locale }: { title: string; url: string; locale: Locale }) {
  const ru = locale === "ru";
  const [copied, setCopied] = useState(false);
  const links = useRef<HTMLDetailsElement>(null);
  const manualLink = useRef<HTMLInputElement>(null);
  const encoded = encodeURIComponent(url);

  async function copyLink() {
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      if (links.current) links.current.open = true;
      manualLink.current?.focus();
      manualLink.current?.select();
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-start gap-x-4 text-sm">
      <details ref={links} className="relative">
        <summary
          className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded text-electric hover:underline [&::-webkit-details-marker]:hidden"
          onClick={async (event) => {
            if (!navigator.share) return;
            event.preventDefault();
            try {
              await navigator.share({ title, url });
            } catch (error) {
              if (error instanceof DOMException && error.name === "AbortError") return;
              if (links.current) links.current.open = true;
            }
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4">
            <path d="M8.7 13.5l6.6 3.8m0-10.6l-6.6 3.8" />
            <circle cx="6" cy="12" r="3" /><circle cx="18" cy="6" r="3" /><circle cx="18" cy="18" r="3" />
          </svg>
          {ru ? "Поделиться" : "Share"}
        </summary>
        <div className="absolute left-0 z-10 grid w-64 gap-2 rounded-md border border-ink/10 bg-white p-3 shadow-quiet">
          <a className="py-2 text-electric underline" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="py-2 text-electric underline" href={`https://t.me/share/url?url=${encoded}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">Telegram</a>
          <input ref={manualLink} aria-label={ru ? "Постоянная ссылка" : "Permanent link"} className="min-w-0 rounded border border-ink/20 px-2 py-2" value={url} readOnly onFocus={(event) => event.currentTarget.select()} />
        </div>
      </details>
      <button type="button" className="flex min-h-11 items-center gap-2 rounded text-electric hover:underline" onClick={copyLink}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4">
          <path d="M10 13.5a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7l-2 2m2.5 4.2a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l2-2" />
        </svg>
        {ru ? "Скопировать ссылку" : "Copy link"}
      </button>
      <span className="self-center text-graphite/75" role="status">{copied ? (ru ? "Ссылка скопирована" : "Link copied") : ""}</span>
    </div>
  );
}
