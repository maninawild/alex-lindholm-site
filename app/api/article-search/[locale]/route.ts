import { getArticleSearchIndex } from "@/lib/article-archive";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ru" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "ru") return new Response(null, { status: 404 });
  return Response.json(getArticleSearchIndex(locale));
}
