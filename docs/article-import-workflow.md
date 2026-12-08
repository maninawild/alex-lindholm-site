# Article import workflow

Import any public post or article URL as a reviewable draft:

```bash
npm run import:url -- "https://example.com/post"
```

The importer:

1. fetches the public page;
2. extracts title, publication date, description and social image where available;
3. extracts article paragraphs when the source exposes them;
4. detects English or Russian;
5. creates a duplicate-safe Markdown draft in `articles/en` or `articles/ru`;
6. preserves the original URL and source;
7. leaves `status: draft` so incomplete imports cannot publish accidentally.

Before publishing, prepare complete English and Russian versions, review text and metadata, translate image alt/captions, preserve source links and attachment language, add category/tags, and give both versions the same `translationKey`. The translated file must identify `translatedFrom` and `originalSlug`. Run `npm run validate:publication` before changing both files to:

```yaml
status: published
```

The article archive and the homepage **Latest from Alex** widget then update automatically on the next deployment.


## Publishing an article

1. Confirm the source and verify the facts and outgoing links. Preserve the author’s original and prepare the translation. Keep source dates and reciprocal links between real language versions.
2. Search the web for a real image directly connected to the subject. Start with the primary source, official press material with reuse terms, or an archive with a clear license. Confirm permitted use, source, author and attribution terms on the original page. If no suitable image is available, tell Alex and propose a generated visual for approval before generating or adding it.
3. Place the cover under the article header, above the body. Preserve the frame and proportions. Add a localized caption, descriptive alt text, linked source and creator credit, and license details. Use the same photograph for both languages when it fits. Put supplementary images beside the relevant text.
4. Present tags in a separate HTML list after the text. Link to existing topic pages where the taxonomy fits. Keep the canonical URL, language alternates, Article structured data, social preview and sitemap entry. Provide Share and Copy link using the current language’s canonical address.
5. Check both versions on mobile and desktop, including the layout, photo, captions, links and sharing. Confirm both public URLs and their catalog and sitemap entries after deployment.


## LinkedIn limitation

LinkedIn often returns only Open Graph preview metadata to automated requests. The importer still creates a structured draft with the original URL, title, description and image when available, but the complete post text may need to be pasted into the generated draft. This avoids fragile scraping and accidental publication of incomplete text.
