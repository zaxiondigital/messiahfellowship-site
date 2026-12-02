// Home About block (Dec 2026): wraps the three About paragraphs and the
// "Find out more" button in a maroon 2 × 2 panel:
//   church photo | English text
//   worship photo | Telugu card
// Edits the compiled home template (new element slots 320–326, decls 320 → 327,
// six new consts appended) and the prerendered index.html identically, so
// hydration matches. The Telugu paragraph moves out of the third English
// paragraph into its own card. Run from the site root: node tools/about-grid.js
// Safe to re-run (skips if already applied).
const fs = require('fs');
const JS = fs.readdirSync('.').find(f => /^main-.*\.js$/.test(f));
const NG = '_ngcontent-ng-c2813861141';

const IMG1 = { src: 'images/church-building-close.webp', w: 600, h: 460,
  alt: 'Messiah Fellowship church building on 100 Feet Road near Autonagar Gate, Vijayawada' };
const IMG2 = { src: 'images/sunday-worship.webp', w: 1400, h: 934,
  alt: 'Spirit-filled Sunday worship at Messiah Fellowship church, Vijayawada' };

let js = fs.readFileSync(JS, 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
if (js.includes('"mf-about"') && html.includes('class="mf-about"')) { console.log('already applied'); process.exit(0); }

// ---- the third paragraph: split English / Telugu ----
const m = js.match(/c\(72,"p",8\),d\(73,"( As a church family[^"]*?All our services are in Telugu\.)\\n\\n([^"]*?) "\),u\(\),c\(74,"button",9\),d\(75," FIND OUT MORE "\),u\(\)/);
if (!m) throw new Error('third paragraph / button not found in ' + JS);
const P3EN = m[1] + ' ', TE = ' ' + m[2] + ' ';

// ---- consts: append 6 entries to the app-homepage consts array ----
const a = js.indexOf('selectors:[["app-homepage"]]');
const declsAt = js.indexOf('decls:320,', a);
if (declsAt < 0 || declsAt - a > 200) throw new Error('homepage decls:320 not found');
const b = js.indexOf('consts:[', a) + 7;
let d = 0, i = b, q = null;
for (; i < js.length; i++) {
  const ch = js[i];
  if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
  if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
  if (ch === '[') d++; else if (ch === ']') { d--; if (d === 0) break; }
}
const len = eval(js.slice(b, i + 1)).length;
if (len !== 119) throw new Error('expected 119 consts, found ' + len);
const img = o => JSON.stringify(['src', o.src, 'alt', o.alt, 'width', String(o.w), 'height', String(o.h), 'loading', 'lazy', 'decoding', 'async', 1, 'mf-about-img']);
const newConsts = [ '[1,"mf-about"]', img(IMG1), '[1,"mf-about-en"]', img(IMG2), '[1,"mf-about-te"]', '[1,"desc","mf-te"]' ];
js = js.slice(0, i) + ',' + newConsts.join(',') + js.slice(i);                    // consts 119–124
js = js.replace('decls:320,', 'decls:327,');

// ---- template ----
const t0 = js.indexOf('c(68,"p",8),d(69,');
const oldTail = js.match(/c\(72,"p",8\),d\(73,"[^"]*"\),u\(\),c\(74,"button",9\),d\(75," FIND OUT MORE "\),u\(\)/);
const t1 = oldTail.index + oldTail[0].length;
const inner = js.slice(t0, oldTail.index) +
  'c(72,"p",8),d(73,' + JSON.stringify(P3EN) + '),u(),c(74,"button",9),d(75," FIND OUT MORE "),u()';
js = js.slice(0, t0) +
  'c(320,"div",119),g(321,"img",120),c(322,"div",121)' + inner.replace(/^c\(/, '(') + '(),' +
  'g(323,"img",122),c(324,"div",123)(325,"p",124),d(326,' + JSON.stringify(TE) + '),u()()()' +
  js.slice(t1);

// ---- prerendered index.html ----
const h0 = html.indexOf(`<p ${NG} class="desc"> At Messiah Fellowship`);
const btn = `<button ${NG} class="cta-btn"> FIND OUT MORE </button>`;
const h1 = html.indexOf(btn, h0) + btn.length;
if (h0 < 0 || h1 < btn.length) throw new Error('About paragraphs not found in index.html');
let block = html.slice(h0, h1);
const teHtml = block.match(/All our services are in Telugu\.\n\n([\s\S]*?) <\/p>/);
if (!teHtml) throw new Error('Telugu text not found in index.html');
block = block.replace('All our services are in Telugu.\n\n' + teHtml[1] + ' </p>', 'All our services are in Telugu. </p>');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const imgHtml = o => `<img ${NG} src="${o.src}" alt="${esc(o.alt)}" width="${o.w}" height="${o.h}" loading="lazy" decoding="async" class="mf-about-img">`;
html = html.slice(0, h0) +
  `<div ${NG} class="mf-about">${imgHtml(IMG1)}<div ${NG} class="mf-about-en">${block}</div>` +
  `${imgHtml(IMG2)}<div ${NG} class="mf-about-te"><p ${NG} class="desc mf-te"> ${teHtml[1]} </p></div></div>` +
  html.slice(h1);

fs.writeFileSync(JS, js);
fs.writeFileSync('index.html', html);
console.log('applied to', JS, 'and index.html');
