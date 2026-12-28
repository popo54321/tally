// Builds the layout prototype from the app's own source. Nothing in src/ is changed: this works on a copy.
//   node build.mjs <repo> <out>
// Writes out/new.html (new layout), out/today.html (the app as it is), out/index.html (the frame that switches between them) and the sample data. The fonts are inside the pages.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
const esbuild = createRequire(path.join(REPO, 'package.json'))('esbuild');
const here = f => fs.readFileSync(path.join(HERE, f), 'utf8');
const edit = (dir, f, a, b) => { const p = path.join(dir, f), s = fs.readFileSync(p, 'utf8'); if (s.split(a).length !== 2) throw new Error(f + ': "' + a + '" must appear once'); fs.writeFileSync(p, s.replace(a, () => b)); };

async function make(isNew) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'tally-')); fs.cpSync(path.join(REPO, 'src'), T, { recursive: true });
  edit(T, 'ui/start.js', 'clMaybeShow(!S.entries.length);', '');   // no "What's new" over a prototype that forgets it was seen
  if (isNew) {
    // six small edits the layout needs; everything else is layout.css and layout.js
    fs.appendFileSync(path.join(T, 'main.ts'), `\nimport { render } from './ui/nav.js'; import { V } from './ui/view'; import { sessionEx, dayLabel } from './ui/shared.js'; import { exByKey } from './state/persist';\n(window as any).tallyLayout({ render, V, sessionEx, dayLabel, exByKey });\n`);
    edit(T, 'ui/view.ts', 'HIST_PAGE = 60', 'HIST_PAGE = 14');
    edit(T, 'ui/fold.ts', '`#${p} > .card`', '`#${p} .card`');   // cards now sit in columns
    edit(T, 'ui/tour.ts', "const shut = el && el.closest('.card.folded')", "(window as any).tallyReveal(el);\n  const shut = el && el.closest('.card.folded')");
    edit(T, 'ui/tour.ts', '(el as HTMLElement).offsetParent !== null && ', '');   // the places are fixed to the bottom on a phone, which has no offsetParent
  }
  const js = (await esbuild.build({ entryPoints: [path.join(T, 'main.ts')], bundle: true, write: false, format: 'iife', target: ['chrome90', 'safari15'], charset: 'utf8', legalComments: 'none', logLevel: 'warning' })).outputFiles[0].text;
  let h = fs.readFileSync(path.join(T, 'index.html'), 'utf8');
  const put = (m, t) => { if (h.split(m).length !== 2) throw new Error(m); h = h.replace(m, () => t); };
  put('<!--CSP-->', ''); put('<!--BOOT-->', ''); put('<link rel="manifest" href="manifest.webmanifest">', '');
  put('<link rel="apple-touch-icon" href="apple-touch-icon.png">', ''); put('<link rel="icon" href="icon.svg" type="image/svg+xml">', '');
  put('<!--FONTS-->', fs.readFileSync(path.join(T, 'styles/fonts.css'), 'utf8').replace(/url\((['"]?)(fonts\/[^'")]+)\1\)/g, (m, q, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(REPO, f)).toString('base64') + ')'));
  put('<!--APP_CSS-->', fs.readFileSync(path.join(T, 'styles/app.css'), 'utf8') + (isNew ? '\n</style>\n<style id="layout">\n' + here('layout.css') : ''));
  put('<script>\n<!--APP_JS-->', '<script src="sample-data.js"></script>\n<script>\n' + here('sample.js') + '</script>\n' + (isNew ? '<script>\n' + here('layout.js') + '</script>\n' : '') + '<script>\n' + js);
  fs.rmSync(T, { recursive: true }); return h;
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'new.html'), await make(true));
fs.writeFileSync(path.join(OUT, 'today.html'), await make(false));
fs.writeFileSync(path.join(OUT, 'index.html'), here('frame.html'));
fs.writeFileSync(path.join(OUT, 'sample-data.js'), 'window.TALLY_SAMPLE=' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(REPO, 'tests/fixtures/full-male.json'), 'utf8'))) + ';\n');
console.log('built', OUT);
