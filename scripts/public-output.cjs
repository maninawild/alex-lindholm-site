const fs = require('node:fs');
const path = require('node:path');

// Next emits plain paths locally. Adapter builds put prerendered responses
// under route-cache/<kind>/<owner>/$/<path>. Index by public path in both.
function publicOutput(server = '.next/server') {
  const cache = path.join(server, 'route-cache');
  // A local next start can create a partial runtime cache next to a complete build.
  const adapter = fs.existsSync(cache) && !fs.existsSync(path.join(server, 'app', 'sitemap.xml.body'));
  const root = adapter ? cache : path.join(server, 'app');
  const files = new Map();
  for (const relative of fs.readdirSync(root, { recursive: true })) {
    const file = relative.split(path.sep).join('/');
    if (!/\.(?:html|body)$/.test(file)) continue;
    const name = adapter ? file.match(/^APP_(?:PAGE|ROUTE)\/[^/]+\/\$\/(.+)$/)?.[1] : file;
    if (!name) continue;
    if (files.has(name)) throw new Error('Ambiguous prerendered output ' + name);
    files.set(name, path.join(root, relative));
  }
  function resolve(name) {
    if (!files.has(name)) throw new Error(`Missing prerendered output ${name} in ${root} (${files.size} entries)`);
    return files.get(name);
  }
  return { resolve, names: files.keys() };
}

module.exports = { publicOutput };
