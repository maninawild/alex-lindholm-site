// Run after next build. Check the actual emitted public HTML without contacting a live site.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicOutput } from "./public-output.cjs";

const { resolve } = publicOutput();
const origin = "https://www.axlindholm.nl";
const xml = readFileSync(resolve("sitemap.xml.body"), "utf8");
const pages = new Map();
for (const [entry, location] of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)) {
  const url = new URL(location);
  assert.equal(url.origin, origin);
  assert(!url.search && !url.hash && !/^\/(private|api)(\/|$)/.test(url.pathname), location);
  assert(!pages.has(url.href), `Duplicate sitemap location: ${location}`);
  const translations = new Map();
  for (const [, lang, href] of entry.matchAll(/hreflang="(en|ru)" href="([^"]+)"/g)) {
    translations.set(lang, new URL(href).href);
  }
  pages.set(url.href, translations);
}
assert(pages.has(origin + "/") && pages.has(origin + "/ru"), "Both homepages must be listed");

const titles = new Set();
const descriptions = new Set();
for (const [href, translations] of pages) {
  const path = new URL(href).pathname;
  const html = readFileSync(resolve((path === "/" ? "index" : path.slice(1)) + ".html"), "utf8");
  const head = html.split("</head>", 1)[0];
  const language = translations.get("ru") === href ? "ru" : "en";
  // Vercel may prepend a deployment attribute to the opening html tag.
  const rootTag = head.match(/<html\b[^>]*>/i)?.[0];
  assert.equal(rootTag?.match(/\slang="([^"]+)"/i)?.[1], language, `Initial HTML language: ${path}`);
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert(canonical && new URL(canonical).href === href, `Canonical: ${path}`);
  assert.equal((html.match(/<h1(?: |>|\n)/g) || []).length, 1, `H1: ${path}`);
  assert.match(head, /<title>[^<]+<\/title>/, path);
  assert.match(head, /<meta name="description" content="[^"]+"/, path);
  assert.doesNotMatch(head, /<meta name="robots" content="[^"]*noindex/i, path);
  assert.match(head, /<meta property="og:image" content="https:\/\//, path);
  const title = head.match(/<title>([^<]+)<\/title>/)[1];
  const description = head.match(/<meta name="description" content="([^"]+)"/)[1];
  assert(!titles.has(title), `Duplicate title at ${path}: ${title}`);
  assert(!descriptions.has(description), `Duplicate description at ${path}`);
  titles.add(title);
  descriptions.add(description);
  if (path === "/media" || path === "/ru/media") {
    assert(!html.includes("<iframe"), "YouTube must load only after interaction");
    assert(html.includes("youtube.com/watch"), "Keep video links in static HTML");
  }
  assert.equal(translations.size, 2, `EN/RU sitemap pair: ${path}`);
  for (const [lang, peer] of translations) {
    assert.deepEqual(pages.get(peer), translations, `Reciprocal sitemap links: ${path}`);
    const match = [...head.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)]
      .find(([, language]) => language === lang);
    assert(match && new URL(match[2]).href === peer, `HTML alternate ${lang}: ${path}`);
  }
  if (path === "/" || path === "/ru") {
    assert.match(html, /id="latest-writing-heading"/, path);
    assert.match(html, /<img[^>]*fetchPriority="high"[^>]*alex-hero-01/i, path);
    assert.doesNotMatch(head, /<link rel="preload" as="image"[^>]*(tulip-business-talks|logos)/i, path);
  }
}
console.log(`Public HTML and bilingual sitemap verified on ${pages.size} routes.`);
