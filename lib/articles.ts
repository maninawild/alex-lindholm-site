import { localizedHref, translator } from "@/lib/i18n";
import fs from "node:fs";
import path from "node:path";
import { articleCategories, type ArticleCategory, type ArticleLanguage } from "@/data/article-taxonomy";
import { absoluteUrl, author, siteUrl } from "@/lib/site";

export type ArticleFrontmatter = {
  authorPick?: string;
  id?: string;
  title: string;
  seoTitle?: string;
  slug?: string;
  date?: string;
  tags?: string[];
  category?: ArticleCategory | string;
  language?: ArticleLanguage;
  image?: string;
  imageAlt?: string;
  imageType?: ArticleImageType;
  imageCaption?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageWidth?: string;
  imageHeight?: string;
  coverImage?: string;
  coverImageAlt?: string;
  featuredImage?: string;
  excerpt?: string;
  readingTimeMinutes?: string;
  metaDescription?: string;
  openGraphTitle?: string;
  openGraphDescription?: string;
  relatedArticles?: string[];
  source?: string;
  sourceUrl?: string;
  contentSource?: ContentSource;
  translatedFrom?: ArticleLanguage;
  originalSlug?: string;
  translationKey?: string;
  telegramMessageId?: string;
  originalDate?: string;
  lastReviewed?: string;
  updatedAt?: string;
  updateHistory?: string[];
  status?: ArticleStatus;
  robots?: ArticleRobots;
};

export type ArticleStatus = "published" | "draft";
export type ArticleRobots = "index" | "noindex";
export type ContentSource = "telegram_ru" | "original_en" | "original_ru";
export type ArticleImageType = "editorial" | "event" | "interview" | "photo" | "abstract";

export type Article = {
  authorPick?: boolean;
  id: string;
  title: string;
  seoTitle: string;
  slug: string;
  date?: string;
  tags: string[];
  category: ArticleCategory | string;
  language: ArticleLanguage;
  source: string;
  sourceUrl?: string;
  contentSource: ContentSource;
  translatedFrom?: ArticleLanguage;
  originalSlug?: string;
  translationKey?: string;
  telegramMessageId?: string;
  originalDate?: string;
  lastReviewed?: string;
  updatedAt?: string;
  updateHistory: string[];
  image: string;
  imageAlt: string;
  imageType: ArticleImageType;
  coverImage: string;
  coverImageAlt: string;
  imageCaption?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
  hashtags?: string[];
  featuredImage?: string;
  excerpt: string;
  readingTime: number;
  relatedArticles: string[];
  metaDescription: string;
  openGraphTitle: string;
  openGraphDescription: string;
  status: ArticleStatus;
  robots: ArticleRobots;
  content: string;
  body: string;
  href: string;
};

export type ArticleSummary = Omit<Article, "body" | "content">;

const articlesRoot = path.join(process.cwd(), "articles");
const fallbackCategory = "Innovation";
export const defaultArticleCoverImage = "/media/articles/editorial/default.svg";

// Published Markdown is immutable within a deployment. Each build worker can
// reuse the parsed files, while dev and editorial tools still see file edits.
let publishedArticles: Article[] | undefined;

export function getAllArticles(): Article[] {
  if (process.env.NODE_ENV !== "production") return readPublishedArticles();
  publishedArticles ??= readPublishedArticles();
  return publishedArticles.slice();
}

function readPublishedArticles(): Article[] {
  return (["en", "ru"] as ArticleLanguage[])
    .flatMap((language) => readLanguageArticles(language))
    .filter((article) => article.status === "published")
    .sort((a, b) => {
      const left = a.date ? Date.parse(a.date) : 0;
      const right = b.date ? Date.parse(b.date) : 0;
      return right - left;
    });
}

export function getArticleSummaries(): ArticleSummary[] {
  return getAllArticles().map(({ body, content, ...summary }) => summary);
}

export function getIndexableArticles(): Article[] {
  return getAllArticles().filter((article) => article.robots === "index");
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getAllArticles().find((article) => article.slug === slug);
}

export function getRelatedArticles(article: Article, limit = 3): ArticleSummary[] {
  const allArticles = getArticleSummaries().filter((item) => item.slug !== article.slug);
  const explicit = article.relatedArticles
    .map((slug) => allArticles.find((item) => item.slug === slug))
    .filter(Boolean) as ArticleSummary[];

  const inferred = allArticles
    .filter((item) => !explicit.some((related) => related.slug === item.slug))
    .map((item) => ({
      article: item,
      score:
        (item.category === article.category ? 3 : 0) +
        item.tags.filter((tag) => article.tags.includes(tag)).length +
        (item.language === article.language ? 1 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.article);

  return [...explicit, ...inferred].slice(0, limit);
}

export function getArticleTranslations(article: Pick<Article, "slug" | "language" | "translationKey" | "originalSlug">, candidates: ArticleSummary[] = getArticleSummaries()): ArticleSummary[] {
  const key = article.translationKey || article.originalSlug || article.slug;
  return candidates.filter((item) => {
    if (item.slug === article.slug) return false;
    if (item.language === article.language) return false;
    return item.translationKey === key || item.originalSlug === article.slug || article.originalSlug === item.slug;
  });
}

export function formatArticleDate(date?: string, language: ArticleLanguage = "en") {
  if (!date) return "Undated";

  const monthOnly = /^\d{4}-\d{2}$/.test(date);
  return new Intl.DateTimeFormat(language === "ru" ? "ru-RU" : "en-US", {
    year: "numeric",
    month: "long",
    ...(monthOnly ? {} : { day: "numeric" }),
  }).format(new Date(date));
}

export function articleModifiedDate(article: Pick<ArticleSummary, "updatedAt" | "updateHistory" | "date" | "originalDate">) {
  const dates = [
    article.date || article.originalDate,
    article.updatedAt,
    ...article.updateHistory.map((entry) => {
      const [date, ...note] = entry.split("|");
      return note.join("|").trim() ? date.trim() : undefined;
    }),
  ].filter((date): date is string =>
    Boolean(date && /^\d{4}-\d{2}(?:-\d{2}(?:T.+)?)?$/.test(date) && Number.isFinite(Date.parse(date))),
  );
  return dates.reduce<string | undefined>((latest, date) =>
    !latest || Date.parse(date) > Date.parse(latest) ? date : latest, undefined);
}

export function articleJsonLd(article: Article) {
  const canonicalUrl = absoluteUrl(article.href);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": canonicalUrl + "#article",
    isPartOf: { "@id": siteUrl + "/#website" },
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.originalDate || article.date,
    dateModified: articleModifiedDate(article),
    inLanguage: article.language,
    image: [absoluteUrl(article.coverImage)],
    isAccessibleForFree: true,
    articleSection: article.category,
    author: {
      "@type": "Person",
      "@id": `${siteUrl}/#alex-lindholm`,
      name: author.name,
      jobTitle: author.jobTitle,
      url: absoluteUrl("/articles/authors/alex-lindholm"),
      sameAs: [author.linkedIn],
    },
    publisher: {
      "@type": "Person",
      "@id": `${siteUrl}/#alex-lindholm`,
      name: author.name,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    url: canonicalUrl,
    keywords: [...new Set([...article.tags, ...(article.hashtags ?? []).map((tag) => tag.slice(1))])],
  };
}

export function articleBreadcrumbJsonLd(
  article: Article,
  categoryHref = "/articles",
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: article.language === "ru" ? "Статьи" : "Articles",
        item: absoluteUrl(localizedHref("/articles", article.language)),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: translator(article.language)(article.category),
        item: absoluteUrl(localizedHref(categoryHref, article.language)),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: absoluteUrl(article.href),
      },
    ],
  };
}

function readLanguageArticles(language: ArticleLanguage): Article[] {
  const directory = path.join(articlesRoot, language);

  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory)
    .filter((fileName) => /\.(md|mdx)$/i.test(fileName) && !/ \d+\.(md|mdx)$/i.test(fileName))
    .map((fileName) => readArticleFile(directory, fileName, language))
    .filter(Boolean) as Article[];
}

function readArticleFile(directory: string, fileName: string, fallbackLanguage: ArticleLanguage) {
  const filePath = path.join(directory, fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  const { frontmatter, body } = parseFrontmatter(raw);
  const title = frontmatter.title?.trim();
  const { text, hashtags } = splitClosingHashtags(body);

  if (!title) return undefined;

  const language = frontmatter.language || fallbackLanguage;
  const slug = frontmatter.slug || slugify(path.basename(fileName, path.extname(fileName)));
  const id = frontmatter.id || slug;
  const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [];
  const category = frontmatter.category || inferCategory(tags);
  const excerpt = frontmatter.excerpt || frontmatter.metaDescription || createDescription(text);
  const metaDescription = frontmatter.metaDescription || excerpt;
  const status = frontmatter.status === "draft" ? "draft" : "published";
  const robots = frontmatter.robots === "noindex" ? "noindex" : "index";
  const contentSource = frontmatter.contentSource || inferContentSource(language, frontmatter.sourceUrl);
  const source = frontmatter.source || inferSource(frontmatter.sourceUrl, contentSource);
  const readingTimeOverride = Number(frontmatter.readingTimeMinutes);
  const articleImage = resolveArticleImage({
    category,
    contentSource,
    frontmatter,
    language,
    slug,
    title,
  });

  return {
    id,
    title,
    seoTitle: frontmatter.seoTitle || title,
    slug,
    date: frontmatter.date,
    tags,
    category,
    language,
    source,
    sourceUrl: frontmatter.sourceUrl,
    contentSource,
    translatedFrom: frontmatter.translatedFrom,
    originalSlug: frontmatter.originalSlug,
    translationKey: frontmatter.translationKey,
    authorPick: frontmatter.authorPick === "true",
    telegramMessageId: frontmatter.telegramMessageId,
    originalDate: frontmatter.originalDate,
    lastReviewed: frontmatter.lastReviewed,
    updatedAt: frontmatter.updatedAt,
    updateHistory: Array.isArray(frontmatter.updateHistory)
      ? frontmatter.updateHistory
      : [],
    image: articleImage.image,
    imageAlt: articleImage.imageAlt,
    imageType: articleImage.imageType,
    coverImage: articleImage.image,
    coverImageAlt: articleImage.imageAlt,
    imageCaption: frontmatter.imageCaption,
    imageCredit: frontmatter.imageCredit,
    imageSourceUrl: frontmatter.imageSourceUrl,
    imageLicense: frontmatter.imageLicense,
    imageLicenseUrl: frontmatter.imageLicenseUrl,
    imageWidth: Number(frontmatter.imageWidth) || undefined,
    imageHeight: Number(frontmatter.imageHeight) || undefined,
    hashtags: hashtags.length ? hashtags : undefined,
    featuredImage: frontmatter.featuredImage,
    excerpt,
    readingTime:
      typeof frontmatter.readingTimeMinutes === "string" &&
      Number.isSafeInteger(readingTimeOverride) && readingTimeOverride > 0
        ? readingTimeOverride
        : calculateReadingTime(text, language),
    relatedArticles: Array.isArray(frontmatter.relatedArticles) ? frontmatter.relatedArticles : [],
    metaDescription,
    openGraphTitle: frontmatter.openGraphTitle || title,
    openGraphDescription: frontmatter.openGraphDescription || metaDescription,
    status,
    robots,
    content: text,
    body: text,
    href: `/articles/${slug}`,
  } satisfies Article;
}

function splitClosingHashtags(body: string) {
  const match = body.trim().match(/(?:^|\n\s*\n)((?:#[\p{L}\p{M}\p{N}_]+\s*)+)$/u);
  return match
    ? { text: body.trim().slice(0, match.index).trim(), hashtags: match[1].trim().split(/\s+/) }
    : { text: body.trim(), hashtags: [] };
}

function resolveArticleImage({
  category,
  contentSource,
  frontmatter,
  language,
  slug,
  title,
}: {
  category: ArticleCategory | string;
  contentSource: ContentSource;
  frontmatter: ArticleFrontmatter;
  language: ArticleLanguage;
  slug: string;
  title: string;
}) {
  const explicitImage = frontmatter.image || frontmatter.coverImage || frontmatter.featuredImage;
  const imageType =
    frontmatter.imageType ||
    inferArticleImageType({ contentSource, frontmatter, slug });

  if (explicitImage) {
    const explicitAlt =
      frontmatter.imageAlt ||
      frontmatter.coverImageAlt ||
      createImageAlt({ category, imageType, language, title });

    return {
      image: explicitImage,
      imageAlt: explicitAlt,
      imageType,
    };
  }

  const editorialImage = `/media/articles/editorial/${slug}.svg`;
  const publicImagePath = path.join(process.cwd(), "public", editorialImage.replace(/^\//, ""));

  return {
    image: fs.existsSync(publicImagePath) ? editorialImage : defaultArticleCoverImage,
    imageAlt: createImageAlt({ category, imageType: "editorial", language, title }),
    imageType: "editorial" as ArticleImageType,
  };
}

function inferArticleImageType({
  contentSource,
  frontmatter,
  slug,
}: {
  contentSource: ContentSource;
  frontmatter: ArticleFrontmatter;
  slug: string;
}): ArticleImageType {
  if (frontmatter.imageType) return frontmatter.imageType;
  if (slug.includes("interview")) return "interview";
  if (contentSource === "telegram_ru" && frontmatter.featuredImage) return "photo";
  if (frontmatter.featuredImage) return "photo";
  return "editorial";
}

function createImageAlt({
  category,
  imageType,
  language,
  title,
}: {
  category: ArticleCategory | string;
  imageType: ArticleImageType;
  language: ArticleLanguage;
  title: string;
}) {
  if (imageType === "photo") {
    return language === "ru"
      ? `Иллюстрация к статье «${title}»`
      : `Article image for "${title}"`;
  }

  return language === "ru"
    ? `Редакционная иллюстрация о теме «${title}»`
    : `Editorial illustration about ${category}: ${title}`;
}

function parseFrontmatter(raw: string): { frontmatter: ArticleFrontmatter; body: string } {
  if (!raw.startsWith("---")) return { frontmatter: {} as ArticleFrontmatter, body: raw };

  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { frontmatter: {} as ArticleFrontmatter, body: raw };

  const frontmatterText = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).trim();
  const frontmatter: Record<string, string | string[]> = {};
  const lines = frontmatterText.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;

    const [, key, value] = match;
    if (!value && lines[index + 1]?.trim().startsWith("- ")) {
      const list: string[] = [];
      while (lines[index + 1]?.trim().startsWith("- ")) {
        index += 1;
        list.push(unquote(lines[index].trim().replace(/^- /, "")));
      }
      frontmatter[key] = list;
    } else {
      frontmatter[key] = parseValue(value);
    }
  }

  return { frontmatter: frontmatter as ArticleFrontmatter, body };
}

function parseValue(value: string) {
  const trimmed = value.trim();

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => unquote(item.trim()))
      .filter(Boolean);
  }

  return unquote(trimmed);
}

function unquote(value: string) {
  return value.replace(/^["']|["']$/g, "");
}

function inferCategory(tags: string[]) {
  return tags.find((tag) => articleCategories.includes(tag as ArticleCategory)) || fallbackCategory;
}

function inferContentSource(language: ArticleLanguage, sourceUrl?: string): ContentSource {
  if (sourceUrl?.includes("t.me")) return "telegram_ru";
  if (language === "ru") return "telegram_ru";
  return "original_en";
}

function inferSource(sourceUrl: string | undefined, contentSource: ContentSource) {
  if (contentSource === "telegram_ru") return "Telegram @cynicschool";
  if (contentSource === "original_en" || contentSource === "original_ru") return "Alex Lindholm";
  if (!sourceUrl) return "Original article";
  if (sourceUrl.includes("linkedin.com")) return "LinkedIn";
  return "Original source";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

function calculateReadingTime(body: string, language: ArticleLanguage) {
  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  const wordsPerMinute = language === "ru" ? 170 : 220;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

function createDescription(body: string) {
  const plainText = body
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plainText.length > 158 ? `${plainText.slice(0, 155).trim()}...` : plainText;
}
