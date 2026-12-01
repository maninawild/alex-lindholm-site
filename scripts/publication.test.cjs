const { test } = require('node:test');
const assert = require('node:assert/strict');
const { publicationErrors, loadSource } = require('./validate-publication.cjs');
const original = { slug:'source', language:'en', content:'Source body',title:'Title',metaDescription:'Description',imageAlt:'An illustration' };
const translated = { ...original, slug:'source-ru',language:'ru',content:'Полный русский перевод исходного материала для читателей',translatedFrom:'en',originalSlug:'source' };
test('new original cannot publish without a real translated body',()=>{
 assert.match(publicationErrors([original],()=>[]).join(),/EN\/RU/);
 assert.equal(publicationErrors([original],()=>[],{source:true}).length,0);
 const same={...translated,content:original.content};
 assert.match(publicationErrors([original,same],a=>a.language==='en'?[same]:[original]).join(),/identical/);
});
test('pairs must be reciprocal and must have distinct languages and complete metadata',()=>{
 assert.equal(publicationErrors([original,translated],a=>a.language==='en'?[translated]:[original]).length,0);
 assert.match(publicationErrors([original,translated],a=>a.language==='en'?[translated]:[]).join(),/non-reciprocal/);
});
test('real Reachd translation resolves reciprocally with preserved report and source links',()=>{
 const {getArticleBySlug,getArticleTranslations}=loadSource('lib/articles.ts');
 const en=getArticleBySlug('reachd-ai-investment-notes'),ru=getArticleBySlug('reachd-ai-investment-notes-ru');
 assert.ok(en&&ru);assert.equal(getArticleTranslations(en)[0].slug,ru.slug);assert.equal(getArticleTranslations(ru)[0].slug,en.slug);
 for(const a of [en,ru]){assert.ok(a.content.includes('https://crashtest.inspirexchange.nl/reports/ix-full-audit-report-v3.0.pdf'));assert.ok(a.content.includes('https://www.inspirexchange.nl/'));assert.ok(a.content.includes('€199'));}
});
