// Verify the exact HTML shipped by Next, including pages outside the sitemap.
// No remote requests here. Verify external destinations separately after deploy.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { publicOutput } = require('./public-output.cjs');
const sharp = require('sharp');
const { parse } = require('next/dist/compiled/node-html-parser');
const { digest, loadSource } = require('./validate-publication.cjs');
const approved = require('./reviewed-media.json');
const { events } = loadSource('data/events.ts');
const { eventMedia } = loadSource('data/event-media.ts');
const { officialCompanyUrl } = loadSource('data/company-links.ts');
const origin = 'https://www.axlindholm.nl';

function source(value) {
  assert(value, 'Image URL missing');
  const url = new URL(value.replaceAll('&amp;', '&'), origin);
  if (url.pathname === '/_next/image') return source(url.searchParams.get('url'));
  return url.origin === origin ? decodeURIComponent(url.pathname) : url.href;
}

function checkPin(file, bytes) {
  assert.equal(digest(bytes), approved.assets[file], 'Unreviewed or replaced asset ' + file);
}

function checkBrand(doc, name) {
  const expected = approved.brands[name];
  const cards = doc.querySelectorAll('a[data-brand]').filter(a => a.getAttribute('data-brand') === name);
  assert.equal(cards.length, 1, 'Expected one clickable card for ' + name);
  const a = cards[0];
  assert.equal(a.getAttribute('href'), expected.url, name);
  assert(a.text.includes(name) && a.getAttribute('aria-label')?.includes(name), name);
  assert.equal(source(a.querySelector('img')?.getAttribute('src')), expected.src, name);
}

function checkPages(locale, sitemap, resolve) {
  const prefix = locale === 'ru' ? 'ru/' : '';
  const read = file => parse(fs.readFileSync(resolve(file + '.html'), 'utf8'));
  const home = read(prefix ? 'ru' : 'index');
  const philosophy = home.querySelector('#operating-philosophy');
  assert(!/min-h-.*?vh/.test(philosophy.innerHTML), 'Keep the reading height content-driven');
  for (const selector of ['#beyond-venture-work', '#thinking', '#human-side']) {
    const photo = home.querySelector(selector + ' img');
    assert(photo?.getAttribute('width') && photo.getAttribute('height'), 'Missing intrinsic dimensions ' + selector);
    assert(photo.classList.contains('h-auto') && !photo.classList.contains('object-contain'), 'Framed photograph ' + selector);
  }
  const captions = home.querySelectorAll('#field-notes figure figcaption');
  assert.equal(captions.length, 4);
  for (const caption of captions) {
    assert(caption.text.trim() && caption.classList.contains('text-graphite') && caption.classList.contains('bg-white'));
  }
  const giving = read(prefix + 'donate');
  assert(giving.querySelector('a[href="#contribute"]') && giving.querySelector('#contribute'));
  for (const section of [giving.querySelector('#contribute'), read(prefix + 'donate/anya-tishinskaya').querySelector('#support')]) {
    assert.equal(section.querySelectorAll('a[href^="https://www.paypal.com/paypalme/axlind"]').length, 4);
    assert(section.querySelector('a[href^="https://wa.me/"]'));
  }
  const cards = home.querySelector('#credibility');
  assert.equal(cards.querySelectorAll('[data-brand]').length, approved.home.length);
  for (const name of approved.home) checkBrand(cards, name);
  const list = home.querySelector('#events');
  const seen = new Set();
  for (const event of events) {
    const { slug, coverImage, galleryImages, partners } = event;
    const review = approved.events[slug];
    assert(review, 'Missing media review for ' + slug);
    assert.equal(coverImage, review.cover);
    assert.deepEqual(Array.from(galleryImages), review.photos, slug);
    assert.deepEqual(Array.from(partners, p => p.name), review.partners, slug);
    const route = prefix + 'events/' + slug;
    const page = read(route);
    const main = page.querySelector('main');
    const images = [coverImage, ...galleryImages];
    const actual = main.querySelectorAll('img').filter(i => !i.closest('a[data-brand]'));
    assert.equal(actual.length, images.length, route);
    assert.equal(source(page.querySelector('meta[property="og:image"]').getAttribute('content')), coverImage);
    const schema = JSON.parse(main.querySelector('script[type="application/ld+json"]').rawText);
    const expectedUrls = images.map(src => origin + src);
    assert.deepEqual(schema.image, expectedUrls, route);
    assert.deepEqual(sitemap.get(origin + '/' + route), expectedUrls, 'Sitemap images ' + route);
    assert.equal(schema.url, origin + '/' + route, 'Structured URL ' + route);
    if (event.photoReport) assert(main.querySelector(`a[href="${event.photoReport.url}"]`), 'Missing photo credit');

    for (const [i, file] of images.entries()) {
      assert(!seen.has(file), 'Duplicate event image ' + file);
      seen.add(file);
      assert.equal(source(actual[i].getAttribute('src')), file, route);
      const info = eventMedia[file];
      if (i) assert.equal(info.kind, 'photo', file);
      assert(info[locale]?.trim() && info.ru !== info.en, 'Missing localized caption ' + file);
      assert.equal(actual[i].getAttribute('alt'), info[locale], file);
    }
    assert.equal(main.querySelectorAll('[data-brand]').length, review.partners.length, route);
    for (const name of review.partners) checkBrand(main, name);
    if (event.status === 'past') {
      const card = list.querySelector(`a[href="/${route}"]`);
      assert(card, 'Missing event card ' + route);
      assert.equal(source(card.querySelector('img')?.getAttribute('src')), coverImage);
      for (const name of event.organizer.split(' × ')) {
        const url = officialCompanyUrl(name);
        assert(url && card.closest('article').querySelector(`a[href="${url}"]`), 'Missing organizer ' + name);
      }
    }
  }
  assert.equal(events.length, Object.keys(approved.events).length, 'An event was removed');
  const trip = read(prefix + 'trips/hoge-veluwe');
  const gallery = trip.querySelectorAll('img').filter(i => source(i.getAttribute('src')).startsWith('/media/trips/'));
  assert(gallery.some(i => source(i.getAttribute('src')) === '/media/trips/hoge-veluwe-bridge.webp'));
  assert(gallery.every(i => i.getAttribute('alt')?.trim()), 'Missing trip description');
}

async function checkFile(file, resolve) {
  if (file.startsWith('https://')) return;
  const local = file.startsWith('/_next/') ? '.next' + file.slice(6)
    : file.endsWith('/opengraph-image') ? resolve(file.slice(1) + '.body') : 'public' + file;
  try {
    const bytes = fs.readFileSync(local);
    if (approved.assets[file]) checkPin(file, bytes);
    const image = sharp(bytes, { failOn: 'warning' });
    const { width, height } = await image.metadata();
    const info = eventMedia[file];
    if (info) assert.deepEqual([width, height], [info.width, info.height]);
    // Force decoding. Metadata and a valid JPEG signature missed a half-grey photo.
    const pixels = await image.resize(96, 96, { fit: 'inside' }).flatten({ background: '#888' }).removeAlpha().raw().toBuffer();
    assert(width > 1 && height > 1 && pixels.some((v, i) => v !== pixels[i % 3]), 'Empty image');
  } catch (error) {
    throw new Error(file + ' — ' + error.message);
  }
}

async function main() {
  const { names, resolve } = publicOutput();
  const xml = fs.readFileSync(resolve('sitemap.xml.body'), 'utf8');
  const sitemap = new Map();
  for (const [entry, url] of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)) {
    sitemap.set(url, Array.from(entry.matchAll(/<image:loc>([^<]+)<\/image:loc>/g), m => m[1]));
  }
  checkPages('en', sitemap, resolve);
  checkPages('ru', sitemap, resolve);
  const files = new Set();
  let pages = 0;
  function collect(raw) {
    const file = source(raw);
    assert.doesNotMatch(file, /\/(?:placeholder|dummy|default)\.|\/dating-is-dead-locali\/|\/megathon-amsterdam\/gallery-/i);
    files.add(file);
  }
  for (const name of names) {
    if (!name.endsWith('.html') || /^(?:_|private\/|api\/)/.test(name)) continue;
    const html = fs.readFileSync(resolve(name), 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert.doesNotMatch(html, /\bLocali Hub\b/i, name);
    pages++;
    for (const [tag] of html.matchAll(/<(?:img|source|video|meta|link)\b[^>]*>/gi)) {
      const attrs = Object.fromEntries(Array.from(tag.matchAll(/([\w-]+)="([^"]*)"/g), m => [m[1].toLowerCase(), m[2]]));
      if (tag.startsWith('<img ')) {
        assert('alt' in attrs, name + ' missing alt');
        collect(attrs.src);
      }
      if (attrs.poster) collect(attrs.poster);
      if (attrs.property === 'og:image' || attrs.name === 'twitter:image') collect(attrs.content);
      for (const set of [attrs.srcset, attrs.imagesrcset]) {
        if (set) for (const entry of set.split(/,\s+/)) collect(entry.split(' ')[0]);
      }
    }
    for (const [, file] of html.matchAll(/url\(["']?(\/[^)"']+\.(?:png|webp|jpe?g|svg))["']?\)/gi)) collect(file);
  }
  for (const file of Object.keys(approved.assets)) assert(files.has(file), 'Reviewed asset missing ' + file);
  const queue = [...files];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) await checkFile(queue.pop(), resolve);
  }));
  const external = [...files].filter(f => f.startsWith('https:'));
  console.log(`Public media verified on ${pages} pages. Decoded ${files.size - external.length} files. External checks pending: ${external.length}.`);
}

module.exports = { checkBrand, checkPin, source };
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
