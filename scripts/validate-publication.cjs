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

const jeventsOriginals = new Map([
  ['jevents-5910', '2016/intervyu-s-iroj-dobkinoj'],
  ['jevents-6090', '2016/intervyu-s-ilej-bazarskim'],
  ['jevents-7214', '2016/intervyu-s-arkadiem-masenzhnikom'],
  ['jevents-11826', '2017/intervyu-s-lyonej-landa'],
  ['jevents-14007', '2017/shvetsiya-s-evrejskim-aktsentom-chast-pervaya'],
  ['jevents-16696', '2018/shvetsiya-s-evrejskim-aktsentom-chast-vtoraya-skandinavskij-kompromiss-stokgolma'],
  ['jevents-22234', '2019/shvetsiya-s-evrejskim-aktsentom-chast-tretya-natsionalnyj-harakter-shvedov'],
]);

function isJEventsOriginal(article) {
  const sourcePath = jeventsOriginals.get(article.id);
  return Boolean(sourcePath &&
    sourcePath.split('/')[1] === article.slug &&
    article.language === 'ru' &&
    article.contentSource === 'original_ru' &&
    article.robots === 'noindex' &&
    article.sourceUrl === `https://jevents.ru/${sourcePath}/`);
}

function publicationErrors(articles, translations) {
  const errors = [];
  const seen = new Set();
  for (const article of articles) {
    if (seen.has(article.slug)) errors.push(`Duplicate article slug: ${article.slug}`);
    seen.add(article.slug);
    const counterparts = translations(article);
    if (counterparts.length === 0 && isJEventsOriginal(article)) {
      if (!article.content?.trim() || !article.title?.trim() || !article.metaDescription?.trim() || !article.imageAlt?.trim()) {
        errors.push(`${article.slug}: incomplete archival original or metadata`);
      }
      continue;
    }
    const languages = new Set([article.language, ...counterparts.map(item => item.language)]);
    if (languages.size !== 2 || counterparts.length !== 1) {
      errors.push(`${article.slug}: publish exactly one complete EN/RU pair`);
      continue;
    }
    const other = counterparts[0];
    if (Boolean(article.authorPick) !== Boolean(other.authorPick)) errors.push(`${article.slug}: author’s pick must match its translation`);
    if (!translations(other).some(item => item.slug === article.slug)) errors.push(`${article.slug}: non-reciprocal translation`);
    if (article.translatedFrom && !article.originalSlug) errors.push(`${article.slug}: translation missing originalSlug`);
    if (!article.content?.trim() || !article.title?.trim() || !article.metaDescription?.trim() || !article.imageAlt?.trim()) errors.push(`${article.slug}: incomplete body or localized metadata`);
    if (article.language === 'ru' && (article.content.match(/[А-Яа-яЁё]/g) || []).length < 20) errors.push(`${article.slug}: Russian body is missing`);
    if (article.content === other.content) errors.push(`${article.slug}: translated body is identical to source`);
  }
  return errors;
}
function publicPrivacyErrors() {
  const errors = [];
  const privateLink = /(?:docs|drive)\.google\.com|drive\.usercontent\.google\.com/i;
  const directEmail = /mailto\s*:|[\w.+-]+@[\w.-]+\.(?:com|nl|org|net|io|ru|co|eu|me|edu|info|dev)(?![\w.-])/i;
  const textFile = /\.(?:tsx?|[cm]?js|mdx?|json|html|xml|txt|svg|vcf)$/i;

  function checkDirectory(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        checkDirectory(file);
      } else if (textFile.test(file) && file !== path.join('app', 'api', 'contact', 'route.ts')) {
        const content = fs.readFileSync(file, 'utf8').replace(/&(?:#64|#x40|commat);|%40/gi, '@');
        if (privateLink.test(content) || directEmail.test(content)) {
          errors.push(file + ': remove private source links or direct email contact before publishing');
        }
      }
    }
  }

  for (const directory of ['articles', 'app', 'components', 'data', 'lib', 'public']) {
    checkDirectory(directory);
  }
  return errors;
}

function main() {
  const { getAllArticles, getArticleTranslations } = loadSource('lib/articles.ts');
  const { publicLocaleRoutes, localizedHref, localeAlternates } = loadSource('lib/i18n/index.ts');
  const { getArticlesForTopic, getInsightTopics } = loadSource('lib/insights.ts');
  const articles = getAllArticles();
  const translations = article => getArticleTranslations(article, articles);
  const errors = [...publicationErrors(articles, translations), ...publicPrivacyErrors()];
  const indexable = articles.filter(article => article.robots === 'index');
  for (const topic of getInsightTopics()) {
    const matches = getArticlesForTopic(topic.slug, indexable);
    for (const locale of ['en', 'ru']) {
      if (!matches.some(article => article.language === locale)) errors.push(`Topic ${topic.slug}: no indexable ${locale} articles`);
    }
  }
  for (const route of publicLocaleRoutes) {
    const ru = localizedHref(route, 'ru');
    for (const url of [route, ru]) {
      if (!fs.existsSync(path.join('app', url, 'page.tsx'))) errors.push(`Missing page: ${url}`);
    }
    if (localeAlternates(ru).languages.en !== route) errors.push(`Missing reciprocal page alternate: ${route}`);
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; return; }
  const unpaired = articles.filter(article => translations(article).length === 0);
  console.log(`Publication gate passed: ${articles.length} articles; ${publicLocaleRoutes.length} EN/RU page pairs.`);
  console.log(`Original-language JEvents reprints: ${unpaired.length}.`);
}
module.exports = { publicationErrors, isJEventsOriginal, loadSource, digest };
if (require.main === module) main();
