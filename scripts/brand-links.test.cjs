const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { loadSource } = require('./validate-publication.cjs');
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const module = { exports: {} };
  cache.set(file, module.exports);
  const localRequire = id => {
    if (!id.startsWith('.') && !id.startsWith('@/')) return require(id);
    const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id);
    const resolved = ['.ts', '.tsx', '/index.ts'].map(ext => base + ext).find(fs.existsSync);
    return load(resolved);
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, { module, exports: module.exports, require: localRequire, process, URL, console }, { filename: file });
  cache.set(file, module.exports);
  return module.exports;
}
const { splitCompanyMentions, companyLinks } = load('data/company-links.ts');
const { linkBrandMentions } = load('lib/brand-links.tsx');
const { MarkdownContent } = load('components/markdown-content.tsx');
const hits = text => Array.from(splitCompanyMentions(text)).filter(part => part.url);
const h = React.createElement;
test('official aliases, products and Cyrillic names keep correct destinations', () => {
  assert.equal(hits('Inspirexchange.nl')[0].url, 'https://www.inspirexchange.nl/');
  assert.equal(hits('Claude Code')[0].text, 'Claude Code');
  assert.equal(hits('Кейс Яндекса и Гугла').length, 2);
  assert.equal(hits('WHO')[0].url, 'https://www.who.int/');
  assert.equal(hits('Erasmus+')[0].url, 'https://erasmus-plus.ec.europa.eu/');
  assert.equal(hits('Localie Hub Amsterdam × InspireXchange')[0].url, 'https://hub.localie.co/amsterdam');
  assert.equal(hits('Localie')[0].url, 'https://localie.co/');
  assert.equal(hits('GUIDE')[0].url, 'https://www.guide-match.com/en');
  assert.equal(hits('OpenAIish').length, 0);
});
test('ordinary words and ambiguous identities do not gain guessed company links', () => {
  for (const text of ['Make your next move', 'Make your startup work', 'This guide explains the idea.', 'who are we', 'meta-analysis is useful', 'With Anton Neverov', 'Lehava', 'Guinness Index']) assert.equal(hits(text).length, 0, text);
  assert.equal(hits('Make, Zapier, and Stripe').length, 3);
});
test('linking preserves navigation, citations, code, buttons and forms without nested anchors', () => {
  const node = h('div', null, 'InspireXchange ', h('strong', null, 'OpenAI'), h('a', { href:'/articles/example' }, 'OpenAI'), h('button', null, 'Google'), h('code', null, 'Google'), h('form', { action:'/submit' }, 'Stripe'));
  const html = renderToStaticMarkup(linkBrandMentions(node));
  assert.equal(html.split('<a ').length - 1, 3);
  assert.ok(html.includes('href="/articles/example">OpenAI</a>'));
  assert.ok(html.includes('<button>Google</button>'));
  assert.ok(html.includes('<code>Google</code>'));
  assert.ok(html.includes('<form action="/submit">Stripe</form>'));
  assert.equal(renderToStaticMarkup(linkBrandMentions(linkBrandMentions(node))), html);
});
test('links inside emphasized JEvents passages retain their original destination', () => {
  const content = '**См. [проект](https://vk.com/gesharim).**\n\n*См. [заметку](https://example.org/note).*';
  const html = renderToStaticMarkup(h(MarkdownContent, { content }));
  assert.match(html, /<strong>См\. <a href="https:\/\/vk\.com\/gesharim"/);
  assert.match(html, /<em>См\. <a href="https:\/\/example\.org\/note"/);
});
test('all published EN/RU articles render registered prose mentions as links', () => {
  const { getAllArticles } = loadSource('lib/articles.ts');
  const articles = getAllArticles();
  let brandLinks = 0;
  function walk(node, slug) {
    if (node == null || typeof node === 'boolean' || typeof node === 'number') return;
    if (Array.isArray(node)) return node.forEach(child => walk(child, slug));
    if (typeof node === 'string') { assert.equal(hits(node).length, 0, slug + ': unlinked ' + node); return; }
    if (typeof node.type === 'function') return walk(node.type(node.props), slug);
    if (node.type === 'a') { if (companyLinks.some(item => item.url === node.props.href)) brandLinks++; return; }
    if (['button','form','code','pre','script','style','svg','title'].includes(node.type)) return;
    walk(node.props.children, slug);
  }
  for (const article of articles) {
    const tree = MarkdownContent({ content:article.content });
    walk(tree, article.slug);
    assert.ok(renderToStaticMarkup(tree).length > 100, article.slug);
  }
  assert.ok(articles.some(article => article.language === 'en'));
  assert.ok(articles.some(article => article.language === 'ru'));
  assert.ok(brandLinks > 1000, 'Expected broad coverage, got ' + brandLinks);
  console.log('Audited ' + articles.length + ' article versions; ' + brandLinks + ' official brand links.');
});

test('every event partner has a registered HTTPS destination', () => {
  const { events } = loadSource('data/events.ts');
  const { officialCompanyUrl } = load('data/company-links.ts');
  for (const event of events) for (const partner of event.partners) {
    const href = partner.url;
    const registered = officialCompanyUrl(partner.name === "Visa" ? "Visa Inc." : partner.name);
    assert.equal(href, registered, partner.name);
    assert.ok(href, event.slug + ': ' + partner.name);
    assert.equal(new URL(href).protocol, 'https:');
  }
});
