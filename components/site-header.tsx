"use client";
import { linkBrandMentions } from "@/lib/brand-links";


import { localizedHref, publicLocaleRoutes } from "@/lib/i18n";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/product-venture-leader", label: "For hiring teams" },
  { href: "/#experience", label: "Experience" },
  { href: "/#work", label: "Work" },
  { href: "/lectures-and-speaking", label: "Speaking" },
  { href: "/trips", label: "Trips" },
  { href: "/articles", label: "Articles" },
  { href: "/media", label: "Media" },
  { href: "/donate", label: "Giving" },
  { href: "/#collaborate", label: "Collaborate" },
  { href: "/private", label: "Private", accent: true },
];

const linkedinUrl = "https://www.linkedin.com/in/axlindholm/";

type SiteHeaderProps = {
  transparentAtTop?: boolean;
  privateZone?: boolean;
  contentLanguage?: "en" | "ru";
  languageSwitch?: {
    href: string;
    label: string;
    ariaLabel: string;
  };
};

export function SiteHeader({
  transparentAtTop = true,
  privateZone = false,
  contentLanguage,
  languageSwitch: suppliedLanguageSwitch,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const currentLanguage = contentLanguage || ((pathname === "/ru" || pathname.startsWith("/ru/")) ? "ru" : "en");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 12);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  const ru = currentLanguage === "ru";
  const labels: Record<string, string> = { "For hiring teams": "Для работодателей", Experience: "Опыт", Work: "Проекты", Speaking: "Лекции", Trips: "Поездки", Articles: "Статьи", Media: "Медиа", Collaborate: "Сотрудничество", Private: "Закрытый раздел", Giving: "Поддержать", LinkedIn: "LinkedIn" };
  const localizedNavItems = navItems.map(item => ({ ...item, label: ru ? labels[item.label] : item.label, href: localizedHref(item.href, currentLanguage) }));
  const basePath = pathname.replace(/^\/ru(?=\/|$)/, "") || "/";
  const languageSwitch = suppliedLanguageSwitch ?? (localizedHref(basePath,"ru") !== basePath ? {href: ru ? basePath : localizedHref(basePath,"ru"), label:ru?"EN":"RU", ariaLabel:ru?"Read this page in English":"Читать эту страницу по-русски"}:undefined);

  const isSolid = !transparentAtTop || isScrolled || isMenuOpen;

  return linkBrandMentions((
    <header
      lang={currentLanguage}
      className={`pointer-events-none fixed inset-x-0 z-[100] w-full transition-[background-color,border-color,color,box-shadow] duration-300 ${
        privateZone ? "top-9" : "top-0"
      } ${
        isSolid
          ? "border-b border-ink/10 bg-[rgba(255,255,255,0.92)] text-ink shadow-[0_1px_18px_rgba(16,19,26,0.045)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent text-white"
      }`}
    >
      <nav className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8 md:py-4">
        <Link
          href={localizedHref("/#top", currentLanguage)}
          className={`text-lg font-bold tracking-[-0.01em] transition ${
            isSolid ? "text-ink" : "text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.82)]"
          }`}
          onClick={() => setIsMenuOpen(false)}
        >
          Alex Lindholm
        </Link>
        <div
          className={`hidden items-center gap-x-4 text-sm font-semibold xl:flex ${
            isSolid ? "text-graphite/78" : "text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.78)]"
          }`}
        >
          {localizedNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href === "/donate" && currentLanguage === "ru" ? "/ru/donate" : item.href}
              className={
                item.accent
                  ? `rounded-full border px-3 py-1.5 transition ${
                      isSolid
                        ? pathname.startsWith("/private")
                          ? "border-copper bg-copper text-white"
                          : "border-copper/30 bg-copper/8 text-copper hover:bg-copper hover:text-white"
                        : "border-white/40 bg-[#8F3F4D]/82 text-white hover:bg-[#8F3F4D]"
                    }`
                  : `transition ${isSolid ? "hover:text-ink" : "hover:text-white"}`
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span aria-label={currentLanguage === "ru" ? "Русский" : "English"} className="text-xs font-semibold tracking-[0.08em] opacity-70">{currentLanguage.toUpperCase()}</span>
          {languageSwitch ? (
            <a
              href={languageSwitch.href}
              aria-label={languageSwitch.ariaLabel}
              className={`inline-flex min-h-11 min-w-12 items-center justify-center rounded-md border px-3 text-sm font-bold tracking-[0.08em] transition ${
                isSolid
                  ? "border-electric/30 bg-white text-electric hover:bg-electric hover:text-white"
                  : "border-white/55 bg-ink/24 text-white backdrop-blur-md hover:bg-white hover:text-ink"
              }`}
            >
              {languageSwitch.label}
            </a>
          ) : null}
          <button
            type="button"
            className={`inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-sm font-semibold transition xl:hidden ${
              isSolid
                ? "border-ink/12 bg-white text-ink"
                : "border-white/45 bg-ink/18 text-white backdrop-blur-md [text-shadow:0_1px_8px_rgba(0,0,0,0.72)]"
            }`}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-site-menu"
            onClick={() => setIsMenuOpen((value) => !value)}
          >
            {ru ? (isMenuOpen ? "Закрыть" : "Меню") : (isMenuOpen ? "Close" : "Menu")}
          </button>
        </div>
      </nav>
      {isMenuOpen ? (
        <div id="mobile-site-menu" className="pointer-events-auto border-t border-ink/10 bg-white px-5 py-4 text-ink shadow-quiet xl:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {[...localizedNavItems, { href: linkedinUrl, label: "LinkedIn" }].map((item) => (
              item.href.startsWith("http") ? (
                <a
                  key={item.label}
                  href={item.href === "/donate" && currentLanguage === "ru" ? "/ru/donate" : item.href}
                  className="min-h-12 rounded-md border border-ink/8 px-4 py-3 text-base font-medium text-ink transition hover:border-electric hover:bg-electric/5"
                  target="_blank"
                  rel="noopener noreferrer me"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href === "/donate" && currentLanguage === "ru" ? "/ru/donate" : item.href}
                  className={`min-h-12 rounded-md border px-4 py-3 text-base font-medium transition ${
                    "accent" in item && item.accent
                      ? "border-copper/30 bg-copper/8 text-copper hover:bg-copper hover:text-white"
                      : "border-ink/8 text-ink hover:border-electric hover:bg-electric/5"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              )
            ))}
          </div>
        </div>
      ) : null}
    </header>
  ));
}
