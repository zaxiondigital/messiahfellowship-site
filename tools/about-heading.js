// Home About block: adds an <h2> heading above the maroon panel made by
// tools/about-grid.js (run that first). New slots 327–328 (decls 327 → 329),
// one new const (125). Edits the app bundle and the prerendered index.html
// identically so hydration matches. Safe to re-run.
const fs = require('fs');
const JS = fs.readdirSync('.').find(f => /^main-.*\.js$/.test(f));
const NG = '_ngcontent-ng-c2813861141';
const TITLE = 'Welcome to Messiah Fellowship';

let js = fs.readFileSync(JS, 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
if (js.includes('"mf-about-title"') && html.includes('class="mf-about-title"')) { console.log('already applied'); process.exit(0); }

const a = js.indexOf('selectors:[["app-homepage"]]');
const declsAt = js.indexOf('decls:327,', a);
if (declsAt < 0 || declsAt - a > 200) throw new Error('run tools/about-grid.js first (decls:327 not found)');
const b = js.indexOf('consts:[', a) + 7;
let d = 0, i = b, q = null;
for (; i < js.length; i++) {
  const ch = js[i];
  if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
  if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
  if (ch === '[') d++; else if (ch === ']') { d--; if (d === 0) break; }
}
const len = eval(js.slice(b, i + 1)).length;
if (len !== 125) throw new Error('expected 125 consts, found ' + len);
js = js.slice(0, i) + ',[1,"mf-about-title"]' + js.slice(i);          // const 125
js = js.replace('decls:327,', 'decls:329,');

const anchor = 'c(320,"div",119)';
if (js.split(anchor).length !== 2) throw new Error('panel start not found once');
js = js.replace(anchor, `c(327,"h2",125),d(328,${JSON.stringify(' ' + TITLE + ' ')}),u(),` + anchor);

const hAnchor = `<div ${NG} class="mf-about">`;
if (html.split(hAnchor).length !== 2) throw new Error('panel not found once in index.html');
html = html.replace(hAnchor, `<h2 ${NG} class="mf-about-title"> ${TITLE} </h2>` + hAnchor);

fs.writeFileSync(JS, js);
fs.writeFileSync('index.html', html);
console.log('applied to', JS, 'and index.html');
