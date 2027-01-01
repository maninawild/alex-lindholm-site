import { sitePreview } from "@/lib/i18n/metadata";
import type { Metadata } from "next";
import { ArticlesContent } from "@/components/articles-content";
import { localeAlternates } from "@/lib/i18n";
const title = "Стартапы, ИИ и стартап-виза Нидерландов";
const description = "Статьи Алекса Линдхольма о стартап-визе Нидерландов, поиске инвестиций и проверке спроса. Разборы компаний, которые создают продукты с ИИ.";
export const metadata: Metadata = {
  title: title, description,
  alternates: localeAlternates("/ru/articles"),
  openGraph: { images: [sitePreview("ru")], title, description, url: "/ru/articles", locale: "ru_RU" },
  twitter: { images: [sitePreview("ru")], title, description },
};
export default function Page(){return <ArticlesContent locale="ru"/>;}
