import { sitePreview } from "@/lib/i18n/metadata";
import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { localeAlternates } from "@/lib/i18n";
const title = "Алекс Линдхольм — советник стартапов в Нидерландах";
const description = "Помогаю проверить спрос на продукт, подготовиться к переговорам с инвесторами и выбрать фасилитатора для стартап-визы Нидерландов.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: localeAlternates("/ru"),
  openGraph: { images: [sitePreview("ru")], title, description, url: "/ru", locale: "ru_RU" },
  twitter: { images: [sitePreview("ru")], title, description },
};
export default function Page(){return <HomePage locale="ru" />;}
