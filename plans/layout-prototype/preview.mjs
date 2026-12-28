// A page to try the current build on: the app as built, with made-up data kept only in memory.
//   node preview.mjs <folder>     Writes new.html and sample-data.js there. Run `npm run build` first.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..'), OUT = path.resolve(process.argv[2]);
let h = fs.readFileSync(path.join(REPO, 'dist/index.html'), 'utf8');
const cut = (re, what) => { if (!re.test(h)) throw new Error('not found: ' + what); h = h.replace(re, () => ''); };
cut(/<meta http-equiv="Content-Security-Policy"[^>]*>/, 'policy'); cut(/<link rel="manifest"[^>]*>/, 'manifest'); cut(/<link rel="apple-touch-icon"[^>]*>/, 'icon'); cut(/<link rel="icon"[^>]*>/, 'icon'); cut(/<script>[\s\S]*?serviceWorker[\s\S]*?<\/script>/, 'offline helper');
h = h.replace(/url\((['"]?)(fonts\/[^'")]+)\1\)/g, (m, q, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(REPO, f)).toString('base64') + ')');
const i = h.lastIndexOf('<script>'); h = h.slice(0, i) + '<script src="sample-data.js"></script>\n<script>\n' + fs.readFileSync(path.join(HERE, 'sample.js'), 'utf8') + '</script>\n' + h.slice(i);
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'new.html'), h);
fs.writeFileSync(path.join(OUT, 'sample-data.js'), 'window.TALLY_SAMPLE=' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(REPO, 'tests/fixtures/full-male.json'), 'utf8'))) + ';\n');
