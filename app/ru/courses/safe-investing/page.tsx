import { sitePreview } from "@/lib/i18n/metadata";
import {courseSchema, freeVideoSchema} from "@/lib/safe-investing-content";
import { localeAlternates } from "@/lib/i18n";
import type { Metadata } from "next";
import { SafeInvestingCoursePage } from "@/components/safe-investing-course-page";
import { siteUrl } from "@/lib/site";

const title = "Безопасные инвестиции для начинающих";
const description =
  "Базовый курс Алекса Линдхольма: как устроен финансовый рынок, на чём зарабатывают инвесторы и как новичку снизить риск потери денег.";

export const metadata: Metadata = {
  title,
  description,
  alternates: localeAlternates("/ru/courses/safe-investing"),
  openGraph: {
    images: [sitePreview("ru")],
    title,
    description,
    url: "/ru/courses/safe-investing",
    type: "website",
    locale: "ru_RU",
  },
};

export default function SafeInvestingCourse() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([courseSchema, freeVideoSchema]) }}
      />
      <SafeInvestingCoursePage />
    </>
  );
}
