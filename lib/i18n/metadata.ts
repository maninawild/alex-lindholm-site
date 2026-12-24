import type { Metadata } from 'next';
import { translator, localizedHref, localeAlternates, type Locale } from './index';
// Use the site's existing workshop photo only where there is no dedicated cover.
export function sitePreview(locale: Locale, path = "/") {
  if (path === "/trips/hoge-veluwe") {
    return { url: "/media/alex/alex-travel-01.jpg", alt: locale === "ru" ? "Поездка с Алексом Линдхольмом" : "Trip with Alex Lindholm" };
  }
  return {
    url: "/media/alex/alex-hero-01.jpg",
    alt: locale === "ru" ? "Алекс Линдхольм на семинаре" : "Alex Lindholm at an innovation workshop",
  };
}

export function localizeMetadata(original: Metadata, path: string, locale: Locale): Metadata {
 const t=translator(locale); const url=localizedHref(path,locale);
 const ruTitles: Record<string,string> = {
   "/trips/hoge-veluwe": "Хоге-Велюве и музей Крёллер-Мюллер",
   "/articles/topics/human-centered-ai": "Статьи об ИИ с вниманием к людям",
   "/events/build-night-4-mollie-amsterdam-tech-week-2026": "Build Night #4 в Mollie — Амстердам, июнь 2026",
    "/product-venture-leader":"Управление продуктами и венчурными проектами в Нидерландах","/lectures-and-speaking":"Лекции и выступления","/speaking":"Выступления","/human-centered-ai":"ИИ с вниманием к людям","/startup-mentor":"Менторство стартапов","/consulting":"Консультации","/media":"Медиа и интервью","/articles":"Статьи"};
 const title=locale === "ru" && ruTitles[path] ? ruTitles[path] : typeof original.title==='string'?t(original.title):original.title;
 const images=(value: unknown) => Array.isArray(value) ? value.map(image => typeof image === 'object' && image !== null && 'alt' in image ? {...image, alt: typeof image.alt === 'string' ? t(image.alt) : image.alt} : image) : value;
 const description=original.description?t(original.description):original.description;
 return {...original,title,description,keywords:locale==='ru'?undefined:original.keywords,
 alternates:{...original.alternates,...localeAlternates(url)},
 openGraph:{images: [sitePreview(locale, path)], ...original.openGraph, ...(Array.isArray(original.openGraph?.images) ? {images: images(original.openGraph.images) as NonNullable<Metadata['openGraph']>['images']} : {}),title:locale === 'ru' ? title as string : typeof original.openGraph?.title==='string'?original.openGraph.title:title as string,description:original.openGraph?.description?t(original.openGraph.description):description||undefined,url,locale:locale==='ru'?'ru_RU':'en_US'},
 twitter:{...(!original.openGraph?.images ? { images: [sitePreview(locale, path)] } : {}), ...original.twitter, ...(Array.isArray(original.twitter?.images) ? {images: images(original.twitter.images) as NonNullable<Metadata['twitter']>['images']} : {}),title:typeof title==='string'?title:undefined,description:description||undefined}};
}
