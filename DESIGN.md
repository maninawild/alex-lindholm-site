# Alex Lindholm — design canon

Updated 2 January 2027. This is the working canon for incremental changes, not a mandate to redesign every existing page. Preserve approved content and established identity. Article rules below implement Alex’s request to make reading the primary activity.

## Identity and hierarchy

- Inter for body text and navigation; Newsreader for editorial titles and quotations. Use existing font loading.
- Ink `#10131A` and graphite are text colors, never large content backgrounds. Use white/paper and soft blue `#EFF6FF` surfaces, subtle blue/ink borders and blue `#2563EB` actions. No black or near-black editorial, testimonial, contact, donation or sales panels. Preserve actual photographs and functional photographic overlays; never recolor an image to satisfy the surface rule.
- Each page has one primary purpose and one visible H1. Its useful content comes before taxonomies, institutional descriptions, source administration and sales cards.
- Use whitespace to separate ideas, not to manufacture a full-screen introduction. Avoid duplicate headings, descriptions and navigation. Every framed card must justify its visual weight.
- Keep direct, concrete language. Preserve the author’s complexity through the actual work, not long lists of roles or generic claims.

## Article layout

1. **Reading first.** Compact Articles/category navigation → H1 → author/date/reading time → language/original-or-translation/counterpart → sharing actions → optional cover → body. Do not add publication-status badges, repeated full-title breadcrumbs, a second Back button, tag clouds, source boxes or a pillar card before the body.
2. **Title proportional to text.** 32px mobile, 44px tablet, 52px desktop, line height 1.08. Long titles wrap naturally; never truncate or shrink body type to compensate.
3. **One reading column.** Outer maximum 832px including 20–32px side padding; desktop text width 768px. No sticky share/author/sales sidebar squeezing the article. Do not expand paragraphs to full desktop width.
4. **Text has weight.** Body 18px mobile / 20px desktop, line height 1.75; opening paragraph 19px / 22px. Dark legible text, paragraph spacing, clear headings and underlined links. Tables scroll inside the column, not the page.
5. **Illustration supports reading.** The lead photograph sits after the article header and before the body, across the reading column with its native aspect ratio. Constrain portrait images so they remain in proportion. Use a visible localized caption, linked photo credit and license, and descriptive alt text. Place inline illustrations beside the passages they explain. Telegram galleries stay after their text. Follow the [article publishing workflow](docs/article-import-workflow.md#publishing-an-article) for image sourcing and approval.
6. **Language is visible, provenance remains available.** Show actual content language in header and article; offer only real translations with ordinary links and hreflang. Move explicit introductory translation boilerplate intact to the source footer, while keeping a concise translation label above. Do not move substantive quotations or edit source Markdown.
7. **After reading.** Source/translation disclosure, real topic links, a separate list of tags and update history follow the text. Author and contact actions follow the article, followed by related reading. Share and Copy link sit near the headline and use the canonical URL of the active language. Avoid duplicating metadata as large cards.
8. **SEO stays complete.** Retain canonical URLs, language alternates, Article/BreadcrumbList structured data, descriptions and social images even when their information is no longer repeated visually. Do not change robots flags or dates as part of layout work.

## Interaction, consent and evidence

- Visible keyboard focus; descriptive links; comfortable touch targets. Respect reduced motion. Core reading must work without client JavaScript.
- Only verified statements and existing source dates. Do not manufacture translations, results, source attribution or photo permission.
- Retain approved contact paths and distinguish an intent click from a sent message or received enquiry.
- Implement improvements in shared templates rather than hand-fixing individual articles. Scope article typography under `.article-reading` so unrelated Markdown pages retain their current layout.

## Acceptance checks for future changes

- Inspect a long RU title, its EN counterpart, a long guide, a Telegram article, tables and a single-language page.
- Check 360/390px mobile, 768px tablet and 1280px desktop; no horizontal page overflow or header overlap.
- Reference case: `/articles/2026-11-22-ai-native-startups-and-incumbents-ru`. At 1280×720 the body should begin within approximately 450px; at 390×844 within approximately 500px. Long titles and lead photographs can move the text lower. Check that the header and the start of the photograph are visible without excessive whitespace.
- Compare before/after screenshots and actual body start position. Check real language navigation, source links, one H1 and preserved schema/canonical/robots. Run lint/type/build checks appropriate to the diff.

## Current implementation

Shared route: `app/articles/[slug]/page.tsx`. Typography: scoped `.article-reading` rules in `app/globals.css`. Markdown insertion slot: `components/markdown-content.tsx`. Exact source article files and photo assets remain unchanged by the reading-layout release.

## Photography and captions — approved, 20 November 2026

Approved by Alex on 20 November 2026; applied to the six affected photographs on the Speaking page. Use intrinsic image dimensions for full-frame editorial photographs, without fixed-height dark letterboxing. Put functional captions on a separate solid white surface with dark text. Keep photographic overlays only where their contrast is explicitly checked against the actual image and their computed gradient exists. Apply through scoped photo components rather than a global object-fit change. Preserve existing photo files and prior per-image approval rules.

### Homepage and shared components
- Apply the full-frame rule to every editorial page, including both homepages. Size the column around the photograph using its intrinsic dimensions and automatic height. Keep all four edges visible. Never fill unused space with black, dark bars or a stretched background. For small preview grids, check the focal point and the crop at narrow and wide sizes.
- Set captions on solid paper below the frame. Verify computed contrast of at least 4.5 to 1 for small text. Check the actual site after scrolling, including captions, credits and keyboard focus.
- Size reading sections to the content. Use a single shared gap. Reserve viewport height for the opening hero. Check fixed navigation during scroll at ordinary motion settings.
- On the homepage, compare the visible sizes of logo artwork after accounting for padding inside the file. Keep the approved mark intact. Reveal the name on hover or keyboard focus, keep the accessible name and direct link on touch, and avoid shifting the grid.
- Review EN and RU at 390, 768 and 1440 pixels. Recheck the homepage at a tall desktop height. The build checks editorial dimensions, caption surfaces and the absence of a viewport-height spacer in the philosophy section.

## Event photos and partner links

- Confirm the event, date, permission and credit against the original. Ask Alex about uncertain matches before publishing. Retain the original privately, remove embedded location data from public exports, and commit every public file along with its references.
- Use one genuine cover. Keep only distinct, verified photographs in galleries. A clearly identified poster can introduce an event. Omit the gallery when there are no other confirmed photos. Decorative backgrounds, program cards and generic article diagrams cannot stand in for photographs.
- Inspect the full frame and all four edges. Verify localized descriptions, the homepage card, the event page, the sharing preview and structured data against the same approved files. Serve changed images at a fresh URL and preserve incoming page links.
- Check every organization against its official website. Confirm the mark at its actual display size on the intended background. Keep partner names visible on event pages and provide an accessible, focusable link to the specific destination. Keep organizer links separate from event navigation.
- Record reviewed paths, order, official URLs, credit and file SHA-256 values in `scripts/reviewed-media.json`. Inspect the actual new images before changing any entry. Never refresh the manifest automatically after a failing test.
- `npm run build` checks the emitted EN/RU HTML, photo assignments, decoded local media, logo links, sitemap and metadata. Before release, review phone, tablet and desktop screenshots and check the external URLs. After release, verify final URLs and images on the public domain. Record external challenges separately from broken internal assets.

## Publication and localization — required, 1 December 2026

- Site languages are English and Russian. Publish each new or materially updated public material with full EN/RU versions in the same release: body, headings, excerpt, metadata, image alt/captions, labels, testimonials and contact actions. Keep original URLs, names, figures, dates, source attribution and attachments. A translated page does not mean an external source PDF has been translated; disclose the attachment’s actual language.
- Preserve the original and publish an actual translation with shared `translationKey`, unique slug, `translatedFrom` and `originalSlug`. Link both directions through the registry; canonical points to each page itself and hreflang advertises real counterparts only. Do not silently substitute English content on a Russian page.
- Imports remain drafts until both complete versions and localized assets/captions pass checks. The build publication gate must reject new unpaired public articles and registered pages without reciprocal routes. The historical article archive now also requires real EN/RU counterparts: no grandfathered exemptions. Preserve original publication dates and source-language provenance.
- Review translations against the source for meaning, numbers, links and author voice. Verify raw HTML language, canonical, reciprocal alternates and both language-switch destinations. Check desktop/mobile legibility and light surfaces before calling a release complete.

## Авторский голос в русских статьях

- Пишите от первого лица, когда автор рассказывает о своём опыте или высказывает мнение. Начинайте с наблюдения, сцены, вопроса или конкретной цифры, если такой ход есть в оригинале. Обращайтесь к читателю на «вы», когда это естественно.
- Стройте фразу по-русски. Переставляйте слова и делите длинные фразы, сохраняя ход мысли. Короткая реплика подходит для поворота или шутки. Связанные мысли держите в одном абзаце.
- Объясняйте сложное через конкретный пример. Передавайте сухую иронию и самоиронию там, где они есть у автора. Привычные профессиональные слова можно оставить, редкий термин поясните по-русски при первом упоминании.
- Сверяйте имена, цифры, единицы, цитаты, ссылки и степень уверенности с оригиналом. Перечитайте русский текст отдельно и вслух. Фразы должны звучать естественно без подсказки английского оригинала. Та же вычитка нужна заголовку, описанию и подписи к фотографии.

При подготовке каждой новой или существенно обновлённой статьи сверяйте русские заголовок, текст, анонс, SEO-описание и подпись к обложке с 2–3 текстами близкого жанра из [авторского канона](docs/russian-editorial-voice.md#состав-канона). Прочитайте сами образцы и проверьте лексику, речевые обороты, ритм и интонацию. После стилистической вычитки ещё раз сверьте смысл и факты с исходником. Укажите образцы и результат проверки в описании публикации по [редакционному процессу](docs/article-import-workflow.md#сверка-авторского-голоса). Завершите проверку, пока статья в черновике.

Для английской версии сохраняйте авторские формулировки в подтверждённом оригинале. Для перевода с русского переносите авторскую интонацию и ход мысли из русского источника в естественный английский. Общий английский канон формируется из подтверждённых образцов по [редакционному процессу](docs/article-import-workflow.md#английский-авторский-канон).


## Brand references — required, 2 December 2026

- Link textual company, partner, fund, product and organization mentions to their verified official destination in both languages, through the shared company registry and prose renderer. Check headings, captions, testimonials, event partners and article bodies.
- Preserve explicit editorial citations and existing navigation, article cards, profiles, share actions, buttons and forms. Never create nested anchors or alter code, attributes, metadata or source URLs automatically.
- Verify identity against primary sources before registering a name. Similar names, closed companies, historical brands and fictional/conceptual products require editorial clarification; do not guess a domain or silently substitute a successor.
- Before publication, review new brand names against the registry and unresolved-identity list, test EN/RU rendered links, and check official destinations. An external site's bot restriction is not proof of a broken link; record the limitation honestly.
