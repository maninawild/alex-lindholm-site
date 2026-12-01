const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const ts = require('typescript');

// Run the actual registry: avoid a second, incompatible frontmatter parser.
function loadSource(file, cache = new Map()) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const module = { exports: {} };
  cache.set(file, module.exports);
  const localRequire = id => {
    if (!id.startsWith('.') && !id.startsWith('@/')) return require(id);
    const base = id.startsWith('@/') ? path.resolve(id.slice(2)) : path.resolve(path.dirname(file), id);
    const resolved = fs.existsSync(base + '.ts') ? base + '.ts' : base + '/index.ts';
    return loadSource(resolved, cache);
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText, { module, exports: module.exports, require: localRequire, process, URL, console }, { filename: file });
  cache.set(file, module.exports);
  return module.exports;
}
function digest(raw) { return crypto.createHash('sha256').update(raw).digest('hex'); }
function publicationErrors(articles, translations, legacy = {}) {
  const errors = [];
  const seen = new Set();
  for (const article of articles) {
    if (seen.has(article.slug)) errors.push(`Duplicate article slug: ${article.slug}`);
    seen.add(article.slug);
    const counterparts = translations(article);
    const languages = new Set([article.language, ...counterparts.map(item => item.language)]);
    if (languages.size !== 2 || counterparts.length !== 1) {
      if (!legacy[article.slug]) errors.push(`${article.slug}: publish exactly one complete EN/RU pair`);
      continue;
    }
    const other = counterparts[0];
    if (!translations(other).some(item => item.slug === article.slug)) errors.push(`${article.slug}: non-reciprocal translation`);
    if (article.translatedFrom && !article.originalSlug) errors.push(`${article.slug}: translation missing originalSlug`);
    if (!article.content?.trim() || !article.title?.trim() || !article.metaDescription?.trim() || !article.imageAlt?.trim()) errors.push(`${article.slug}: incomplete body or localized metadata`);
    if (article.language === 'ru' && (article.content.match(/[А-Яа-яЁё]/g) || []).length < 20) errors.push(`${article.slug}: Russian body is missing`);
    if (article.content === other.content) errors.push(`${article.slug}: translated body is identical to source`);
  }
  return errors;
}
function main() {
  const { getAllArticles, getArticleTranslations } = loadSource('lib/articles.ts');
  const { publicLocaleRoutes, localizedHref, localeAlternates } = loadSource('lib/i18n/index.ts');
  const articles = getAllArticles();
  const legacy = JSON.parse(fs.readFileSync('docs/localization/archive-baseline.json', 'utf8'));
  const unchanged = {};
  for (const [slug, entry] of Object.entries(legacy)) {
    if (fs.existsSync(entry.path) && digest(fs.readFileSync(entry.path, 'utf8')) === entry.sha256) unchanged[slug] = true;
  }
  const errors = publicationErrors(articles, getArticleTranslations, unchanged);
  for (const route of publicLocaleRoutes) {
    const ru = localizedHref(route, 'ru');
    for (const url of [route, ru]) {
      if (!fs.existsSync(path.join('app', url, 'page.tsx'))) errors.push(`Missing page: ${url}`);
    }
    if (localeAlternates(ru).languages.en !== route) errors.push(`Missing reciprocal page alternate: ${route}`);
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; return; }
  const unpaired = articles.filter(article => getArticleTranslations(article).length === 0);
  console.log(`Publication gate passed: ${articles.length} articles; ${publicLocaleRoutes.length} EN/RU page pairs.`);
  console.log(`Historical archive still awaiting translation: ${unpaired.length} unchanged originals. This is NOT a complete archive localization.`);
}
module.exports = { publicationErrors, loadSource, digest };
if (require.main === module) main();
