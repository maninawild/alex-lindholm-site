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


## Public-source privacy

Never include private source files, Google Docs or Drive URLs, or Alex’s email addresses in published copy, metadata, structured data, public assets or repository documentation. Use the public article counterpart or a verified public source. If there is no public source URL, credit the author in plain text. Keep links to drafts and source files in private editorial storage. Offer WhatsApp, the website form or a booking link for contact. Prefer the paid strategy session where a consultation fits.

## Author review and publication workflow

- Draft ONE article at a time in Russian in the conversation. Do not prepare two language versions for author review. Wait for Alex's approval before translating or adding the post to the editorial calendar.
- After approval, add only the approved single-language post, its three hashtags and its embedded approved visual to the publishing Google Doc. Group planned publication dates in dated tabs, using the existing editorial document as the layout reference. No process commentary, alternative wording, internal notes or duplicate translation for Alex to edit. Keep internal draft links private.
- On the website, publish the approved Russian original and the English translation together. Use `contentSource: original_ru` and set `translatedFrom: ru` and `originalSlug` on the English counterpart. Preserve the author's voice and edits; avoid paraphrasing approved text. Include exactly three relevant hashtags in every LinkedIn draft; use short hyphens (-), never em or en dashes.
- One idea, a sharp opening grounded in a concrete observation, evidence, a human consequence and one natural question or CTA. Prioritize a thoughtful, lightly ironic, direct author voice, not marketing copy or generic AI language.
- Use one strong, relevant editorial visual. Prefer a real, verifiably reusable photograph; check date, source, permission, credit, caption and alt text. No generic robots, startup rockets, handshakes or decorative charts. Where no appropriate photo exists, propose a distinctive concept, obtain approval, and label generated illustrations accurately. Embed the actual approved image in the publishing document and use the same local optimized image on the two site pages.

## Publishing an article

1. Confirm the source and verify the facts and outgoing links. Preserve the author’s original and prepare the translation. Keep source dates and reciprocal links between real language versions.
2. Search the web for a real image directly connected to the subject. Start with the primary source, official press material with reuse terms, or an archive with a clear license. Confirm permitted use, source, author and attribution terms on the original page. If no suitable image is available, tell Alex and propose a generated visual for approval before generating or adding it.
3. Place the cover under the article header, above the body. Preserve the frame and proportions. Add a localized caption, descriptive alt text, linked source and creator credit, and license details. Use the same photograph for both languages when it fits. Put supplementary images beside the relevant text.
4. Present tags in a separate HTML list after the text. Link to existing topic pages where the taxonomy fits. Keep the canonical URL, language alternates, Article structured data, social preview and sitemap entry. Provide Share and Copy link using the current language’s canonical address.
5. Check both versions on mobile and desktop, including the layout, photo, captions, links and sharing. Confirm both public URLs and their catalog and sitemap entries after deployment.


## Сверка авторского голоса

Проводите вычитку до смены статуса на `published` для каждой новой или существенно обновлённой статьи.

1. Прочитайте исходник и 2–3 подтверждённых [русских авторских текста](./russian-editorial-voice.md#состав-канона) близкого жанра. Для текста об увольнениях подойдёт разбор Xsolla, для объясняющей статьи — заметка о неопределённости. Сверяйте черновик с фразами в самих текстах и используйте разбор канона как указатель.
2. Прочитайте русскую версию отдельно. Сверьте выбор слов, глаголы и обороты, длину фраз, обращение к читателю, степень разговорности и работу иронии. Проверьте заголовок, зачин, финал, анонс, SEO-описание и подпись к обложке. Замените кальки и шаблонные фразы. Сохраняйте жанр и меру резкости исходника. Примеры задают интонацию и логику текста. Новые шутки, оценки или эпизоды личного опыта требуют авторского подтверждения.
3. Сверьте версии по исходнику. Проверьте тезис, меру уверенности, имена, числа, даты, цитаты и ссылки. При обнаружении расхождения в фактах или позиции сначала уточните его.
4. В описании PR или внутренней записи о публикации оставьте ссылки на выбранные образцы и одну фразу о том, что проверено или исправлено. Закройте эту проверку до публикации. Команда `npm run validate:publication` проверяет техническую готовность и запускается отдельно от редакционной вычитки.

## Английский авторский канон

В инвентаризации 62 англоязычные статьи сайта от 2020–2022 годов оказались переводами русских материалов Telegram. Для отбора английских образцов используйте подтверждённое происхождение. Слова `original_en` обозначают исходный язык версии. Участие автора и ИИ подтверждается отдельно.

Начните с 3–5 английских текстов или фрагментов из авторских черновиков, старых публикаций, эссе или писем, которые Алекс сам написал и разрешил использовать как образцы. Для каждого запишите жанр, дату, подтверждённый фрагмент и ссылку на источник или внутренний черновик. Для совместно написанного текста эталоном может быть конкретный абзац с подтверждённой авторской формулировкой. Добавляйте образцы после подтверждения Алекса.

Пока корпус формируется, при публикации английского авторского оригинала сохраняйте его лексику и интонацию. При переводе с русского проверяйте английскую версию по подтверждённому русскому исходнику и вычитывайте английские фразы на естественность. Отмечайте в записи о публикации, какой источник использован.

## Author’s picks

Use `authorPick: true` in both versions for a work Alex identifies as an editorial highlight. Keep the label separate from measures of popularity. Use verified figures from the author's analytics to identify high-performing posts, and compare the same metrics over a comparable period. Public engagement figures can be cited for a visible post with an observation date.

## Topic publishing and indexing

- Before adding or changing a topic, verify its published articles on both locale pages. Match localized titles, descriptions and tags, including punctuation and spelling variants. A topic displayed in the directory must contain at least one indexable article in that language.
- The publication validator checks every configured topic in both languages. A missing locale result fails the build. Empty or entirely noindex topic locales receive `noindex`, and the sitemap includes topic pairs only when both have indexable articles.
- After deployment, check the topic URL, visible list and count, canonical and reciprocal alternates in EN and RU. Check that the topic pair appears in the sitemap and has no `noindex` directive. Keep intentional article-level `noindex` decisions intact.

## Indexing and image provenance

- Published EN/RU versions are indexable by default. For an editorially approved exception, use explicit `robots: noindex` in the relevant file and document the reason and review trigger with the decision. Verify the resulting robots directive and sitemap after release. When reconsidering an exception, compare the source, substantial overlap and completeness across both versions.
- Record material edits in `updatedAt` or as a dated `updateHistory` entry. Preserve the publication date and use `lastReviewed` for review without a material edit.
- Record the image type and provenance in `imageType`, `imageSourceUrl`, `imageCredit` and `imageLicense`. Add `imageLicenseUrl` when the license has a stable URL. Check supplied imagery and both translations before changing a shared cover. Preserve original photography and documentary assets. Flag uncertain origin for editorial review.
- Once production is verified, use the [IndexNow procedure](./AI_SEARCH_DISCOVERABILITY.md#indexnow) for changed public URLs.

## LinkedIn limitation

LinkedIn often returns only Open Graph preview metadata to automated requests. The importer still creates a structured draft with the original URL, title, description and image when available, but the complete post text may need to be pasted into the generated draft. This avoids fragile scraping and accidental publication of incomplete text.
