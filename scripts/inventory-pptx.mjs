/**
 * Inventaris fitur OOXML yang dipakai di seluruh slide sebuah .pptx.
 * Usage: node scripts/inventory-pptx.mjs <file.pptx>
 */
import { readFileSync } from 'node:fs';
import JSZip from 'jszip';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM();
globalThis.DOMParser = window.DOMParser;

const file = process.argv[2] ?? 'Editorial Plan-Jan & Clift.pptx';
const zip = await JSZip.loadAsync(readFileSync(file));

const FEATURES = [
  ['a:gradFill', 'gradient fill'],
  ['a:blipFill', 'fill gambar (blipFill)'],
  ['a:pattFill', 'pattern fill'],
  ['p:pic', 'objek gambar (p:pic)'],
  ['p:grpSp', 'group shape'],
  ['p:cxnSp', 'konektor/garis'],
  ['a:buChar', 'bullet karakter'],
  ['a:buAutoNum', 'bullet nomor'],
  ['a:lnSpc', 'spasi baris'],
  ['a:spcBef', 'spasi sebelum paragraf'],
  ['a:spcAft', 'spasi sesudah paragraf'],
  ['a:headEnd', 'panah awal garis'],
  ['a:tailEnd', 'panah akhir garis'],
  ['a:prstDash', 'garis putus-putus'],
  ['a:latin', 'font latin'],
  ['a:ea', 'font asia'],
  ['p:ph', 'placeholder'],
  ['a:effectLst', 'efek (shadow dsb)'],
  ['a:outerShdw', 'shadow'],
  ['a:noFill', 'tanpa fill'],
  ['a:gsLst', 'gradient stops'],
  ['a:lin ', 'linear gradient'],
  ['a:path ', 'path gradient'],
  ['a:schemeClr', 'warna tema'],
  ['a:txBody', 'teks'],
];

const totals = Object.fromEntries(FEATURES.map(([tag]) => [tag, 0]));
const perSlide = [];

const slidePaths = Object.keys(zip.files)
  .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
  .sort((a, b) => Number(a.match(/(\d+)/)?.[1]) - Number(b.match(/(\d+)/)?.[1]));

for (const path of slidePaths) {
  const xml = await zip.files[path].async('text');
  const counts = {};
  FEATURES.forEach(([tag]) => {
    const n = xml.split(tag).length - 1;
    counts[tag] = n;
    totals[tag] += n;
  });
  perSlide.push({ path, counts });
}

console.log(`File: ${file} — ${slidePaths.length} slide\n`);
console.log('TOTAL fitur dipakai:');
FEATURES.forEach(([tag, label]) => {
  if (totals[tag] > 0) console.log(`  ${String(totals[tag]).padStart(4)} × ${label} (${tag.trim()})`);
});

console.log('\nPer slide (hanya yang > 0):');
perSlide.forEach(({ path, counts }) => {
  const used = Object.entries(counts).filter(([, n]) => n > 0).map(([t, n]) => `${t.trim()}=${n}`);
  console.log(`  ${path.replace('ppt/slides/', '')}: ${used.join(' ')}`);
});

// font yang dipakai
const fonts = new Set();
for (const path of slidePaths) {
  const xml = await zip.files[path].async('text');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  Array.from(doc.getElementsByTagName('a:latin')).forEach((el) => {
    const typeface = el.getAttribute('typeface');
    if (typeface) fonts.add(typeface);
  });
}
console.log(`\nFont dipakai: ${Array.from(fonts).join(', ') || '(default)'}`);

// media & penggunaannya
const mediaPaths = Object.keys(zip.files).filter((p) => p.startsWith('ppt/media/'));
console.log(`Media (${mediaPaths.length}): ${mediaPaths.join(', ')}`);
for (const path of slidePaths) {
  const relsPath = path.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels';
  if (!zip.files[relsPath]) continue;
  const rels = await zip.files[relsPath].async('text');
  const media = rels.match(/\.\.\/media\/[^"]+/g);
  if (media) console.log(`  ${path.replace('ppt/slides/', '')} → ${media.join(', ')}`);
}
