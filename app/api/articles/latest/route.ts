import { NextResponse } from "next/server";
import { getArticleSummaries } from "@/lib/articles";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("lang") === "ru" ? "ru" : "en";
  const article = getArticleSummaries().find(article => article.language === locale);

  if (!article) {
    return NextResponse.json({ article: null }, { status: 200 });
  }

  return NextResponse.json({
    article: {
      title: article.title,
      language: article.language,
      href: article.href,
      date: article.date,
      excerpt: article.excerpt,
      coverImage: article.coverImage,
      coverImageAlt: article.coverImageAlt,
      source: article.source,
      sourceUrl: article.sourceUrl,
    },
  });
}
