const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parse } = require('next/dist/compiled/node-html-parser');
const { checkBrand, checkPin, source } = require('./check-public-media.cjs');
const { brands, assets } = require('./reviewed-media.json');

test('each approved file is present with the reviewed bytes', () => {
  for (const file of Object.keys(assets)) checkPin(file, fs.readFileSync('public' + file));
});

test('a valid unrelated photograph at an approved URL cannot pass', () => {
  assert.throws(() => checkPin('/images/events/dating-is-dead-localie/alex-localie-talk.webp',
    fs.readFileSync('public/media/contact-people.jpg')), /Unreviewed or replaced asset/);
});

test('an arrow with no link or an incorrect Localie landing page cannot pass', () => {
  const name = 'Localie Hub Amsterdam';
  const { url, src } = brands[name];
  const html = `<a data-brand="${name}" href="${url}" aria-label="Open ${name}"><img src="${src}" alt="">${name} ↗</a>`;
  checkBrand(parse(html), name);
  assert.throws(() => checkBrand(parse(html.replace('<a ', '<article ').replace('</a>', '</article>')), name));
  assert.throws(() => checkBrand(parse(html.replace(url, 'https://localie.co/')), name));
  assert.throws(() => checkBrand(parse(html.replace(src, brands.GUIDE.src)), name));
});

test('image optimizer and deployment query strings resolve to the original path', () => {
  assert.equal(source('/_next/image?url=%2Fmedia%2Fexample.webp%3Fdpl%3Ddemo&amp;w=640&amp;q=75'), '/media/example.webp');
});

test('both local and adapter layouts expose the same emitted files', () => {
  const path = require('node:path');
  const { publicOutput } = require('./public-output.cjs');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'site-output-'));
  try {
    for (const layout of ['plain', 'adapter']) {
      const root = path.join(dir, layout);
      const files = ['index.html', 'ru/events/example.html', 'sitemap.xml.body', 'links/opengraph-image.body'];
      for (const name of files) {
        const kind = name.endsWith('.html') ? 'APP_PAGE' : 'APP_ROUTE';
        const folder = layout === 'plain' ? 'app' : `route-cache/${kind}/owner/$`;
        const file = path.join(root, folder, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, name);
      }
      const output = publicOutput(root);
      assert.deepEqual([...output.names].sort(), files.sort());
      for (const name of files) assert.equal(fs.readFileSync(output.resolve(name), 'utf8'), name);
      assert.throws(() => output.resolve('absent.html'), /Missing prerendered/);
    }
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
});
