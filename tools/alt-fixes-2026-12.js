// Photo descriptions (alt text), December 2026 review. Many gallery photos had
// placeholder or wrong alts (prayer photos said "youth Ministry", vegetable photos
// said "children Ministry"). Each fix is scoped to one page and its own component
// in the app bundle, because the same placeholder is used on several pages.
// Run from the site root: node tools/alt-fixes-2026-12.js   (safe to re-run)
const fs = require('fs');
const JS = fs.readdirSync('.').find(f => /^main-.*\.js$/.test(f));
const FIXES = [
  // [page folder ('' = home), component, old alt, new alt]
  ['', 'app-homepage', 'Pastors', 'Dr. Sajja Ratna Kumar and Mrs. Sajja Jyothi'],
  ['', 'app-homepage', 'Pastor Eliazer', 'Pastor Sajja Eliazer'],
  ['children', 'app-childrenministries', 'children Ministry', "Children's Ministry and Sunday School at Messiah Fellowship"],
  ['vegetables', 'app-vegetables', 'children Ministry', 'Vegetable distribution by Messiah Fellowship, Vijayawada'],
  ['prayer', 'app-prayertower', 'youth Ministry', 'Prayer at the Messiah Fellowship Global Prayer Tower'],
  ['youth', 'app-youthministries', 'youth Ministry', 'Youth Ministry at Messiah Fellowship'],
  ['women', 'app-womenministries', 'women Ministry', "Women's Ministry at Messiah Fellowship"],
  ['men', 'app-menministries', 'men Ministry', "Men's Ministry at Messiah Fellowship"],
  ['kamalaarts', 'app-kamalaarts', 'kamalaarts', 'Women training at the Kamala Arts and Craft center'],
  ['widowcare', 'app-widowcareministries', 'widowcare', 'Widow Care Ministry at Messiah Fellowship'],
  ['widowcare', 'app-widowcareministries', 'widow', 'Widow Care Ministry at Messiah Fellowship'],
  ['medical', 'app-medicalministries', 'Relief Works', 'Free medical camp by Messiah Fellowship'],
  ['floodrelief', 'app-floodrelif', 'Relief Works', 'Flood relief work by Messiah Fellowship'],
  ['contact', 'app-contact', 'Church Building', 'Messiah Fellowship church building, Vijayawada'],
  ...['News 1', 'News 2', 'News 3', 'News 4', 'News 5', 'News 6'].map(a =>
    ['inthenews', 'app-inthenews', a, 'Newspaper report on Messiah Fellowship and its outreach']),
];

let js = fs.readFileSync(JS, 'utf8');
const region = sel => {
  const a = js.indexOf(`selectors:[["${sel}"]]`);
  if (a < 0) throw new Error('component not found: ' + sel);
  let b = js.indexOf('selectors:[[', a + 10); if (b < 0) b = js.length;
  return [a, b];
};
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
let total = 0;
for (const [page, sel, oldA, newA] of FIXES) {
  const [a, b] = region(sel);
  const part = js.slice(a, b);
  const from = `"alt",${JSON.stringify(oldA)}`, to = `"alt",${JSON.stringify(newA)}`;
  const nj = part.split(from).length - 1;
  js = js.slice(0, a) + part.split(from).join(to) + js.slice(b);
  const file = (page ? page + '/' : '') + 'index.html';
  let html = fs.readFileSync(file, 'utf8');
  const hf = `alt="${attr(oldA)}"`, ht = `alt="${attr(newA)}"`;
  const nh = html.split(hf).length - 1;
  if (nh) fs.writeFileSync(file, html.split(hf).join(ht));
  total += nj + nh;
  console.log(`${(page || 'home').padEnd(12)} ${oldA.padEnd(18)} app:${nj} page:${nh}`);
}
fs.writeFileSync(JS, js);
console.log('replacements:', total);
