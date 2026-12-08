# Search and AI Discoverability

This document describes the technical discovery infrastructure for the public website. It does not imply or guarantee rankings, inclusion in AI answers, or citations.

## Crawler access

`/robots.txt` allows public crawling by Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, and other standards-compliant crawlers. API routes are excluded. The file points to the absolute sitemap URL at `https://www.axlindholm.nl/sitemap.xml`.

## Sitemap

The App Router generates `/sitemap.xml` from public pages, events and indexable articles. Published articles are indexable by default. Drafts and articles explicitly marked `robots: noindex` are excluded. The latter can still appear in the public archive. Sitemap language alternates link to existing, indexable translations.

Set `updatedAt` on substantial editorial changes, or record the dated change in `updateHistory` as `YYYY-MM-DD | Summary of changes`. Sitemap `lastmod`, Article JSON-LD and Open Graph use the latest of those dates and the publication date. A review without a material edit and an indexing-only change leave the article's dates intact.

## Archive and search

The English and Russian archives show up to 24 article cards per page. Numbered HTML links reach the complete archive. Each numbered page has its own canonical URL and appears in the sitemap. Search and filters load a generated index on demand for the selected language. Only published articles enter the search index. The index includes article text, headings and descriptions and supports filtering by publication year and topic.

The approved Markdown files are the source of truth. The article registry automatically updates the archive, sitemap, language alternates, RSS and structured data on deployment.

## Metadata and structured data

The canonical site origin is `https://www.axlindholm.nl`. Indexable pages expose canonical metadata through the existing Next.js metadata implementation. Published articles expose their existing title and description as HTML, Open Graph, and Twitter metadata, together with article dates, author, locale, and available social images.

The root layout exposes reusable `WebSite` and `Person` entities. Published article pages expose `Article` and `BreadcrumbList` JSON-LD. The central author entity is Alex Lindholm, Startup Visa & Facilitator Advocate, and links only to the existing public LinkedIn profile.

Article language alternates are generated only for matching published translations. Article alternates only include published counterparts. The archive has separate English and Russian routes.

## Feeds

Published articles are available from:

- English: `https://www.axlindholm.nl/feeds/articles-en.xml`
- Russian: `https://www.axlindholm.nl/feeds/articles-ru.xml`

Each RSS feed is generated from the existing article registry and excludes drafts.

## IndexNow

After confirming successful production deployment, submit public URLs changed by the release. Include newly indexable articles and newly created archive pages. Use the existing key served at `https://www.axlindholm.nl/indexnow.txt`:

```sh
npm run indexnow -- https://www.axlindholm.nl/articles/example https://www.axlindholm.nl/ru/articles/page/2
```

The script validates that URLs belong to the public site. The key must be publicly reachable at the listed location so participating search engines can verify ownership. IndexNow submissions run after production verification. Check Google indexing separately in Search Console.

## Search-engine verification

The root metadata reads optional deployment-only values:

- `GOOGLE_SITE_VERIFICATION` for Google Search Console;
- `BING_SITE_VERIFICATION` for Bing Webmaster Tools.

Add the values in Vercel project settings for the Production environment, then redeploy. When a value is absent, no empty verification tag is emitted and the build continues normally. Verification tokens must not be committed to the repository.

## llms.txt

No `/llms.txt` route is added. Search engines and AI answer engines can use the standard sitemap, feeds, metadata, linked HTML, and structured data.

## Post-deployment checks

- Confirm `robots.txt`, `sitemap.xml`, both feeds, and representative English and Russian articles return HTTP 200.
- Confirm a missing article returns HTTP 404.
- Inspect canonical and language-alternate tags in the deployed HTML.
- Validate `WebSite`, `Person`, `Article`, and `BreadcrumbList` JSON-LD.
- Confirm article titles, descriptions, headings, and body text are present in the initial HTML response.
- Confirm the canonical host redirects are configured once at the hosting or DNS layer, without redirect chains.
- Verify the changed URL set against production before submitting it through IndexNow.

Google Search Console is required to verify the domain, submit and monitor the sitemap, inspect Google indexing, and review enhancements. Bing Webmaster Tools is required to verify Bing ownership, submit and monitor the sitemap, inspect Bing indexing, and review IndexNow status. Those external account tasks cannot be completed from the repository alone.

Vercel or the active CDN must also be checked after deployment to confirm that `http` and non-`www` requests resolve to the canonical HTTPS `www` host without a redirect chain, and that legitimate search crawlers are not presented with authentication, bot challenges, HTTP 401, or HTTP 403 responses.
