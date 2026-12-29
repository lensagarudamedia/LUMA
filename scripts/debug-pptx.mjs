/**
 * Diagnostik parser PPTX terhadap file nyata.
 * Usage: node scripts/debug-pptx.mjs <file.pptx>
 * Output: ukuran slide, hasil parse per elemen, + mentah xfrm (EMU) untuk pembanding.
 */
import { readFileSync } from 'node:fs';
import JSZip from 'jszip';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM();
globalThis.DOMParser = window.DOMParser;

const { importPptx } = await import('../resources/js/utils/pptxImporter.js');

const file = process.argv[2] ?? 'Editorial Plan-Jan & Clift.pptx';
const buffer = readFileSync(file);
console.log(`File: ${file} (${(buffer.length / 1024).toFixed(0)} KB)\n`);

const result = await importPptx(buffer);
console.log(`Rasio terdeteksi : ${result.ratio}`);
console.log(`Ukuran slide EMU : ${result.slideSize.w} x ${result.slideSize.h}`);
console.log(`Jumlah slide     : ${result.slides.length}`);
console.log(`Jumlah media     : ${Object.keys(result.media).length}\n`);

const limit = Number(process.argv[3] ?? 3);
result.slides.slice(0, limit).forEach((slide, index) => {
  console.log(`\n===== SLIDE ${index + 1}: "${slide.title}" (bg: ${slide.bg ?? '-'}, notes: ${slide.notes ? 'ada' : '-'}) =====`);
  console.log(`Elemen: ${slide.elements.length}`);
  slide.elements.forEach((el, i) => {
    const pos = `x=${el.x?.toFixed(1)} y=${el.y?.toFixed(1)} w=${el.w?.toFixed(1)} h=${el.h?.toFixed(1)}`;
    let extra = '';
    if (el.kind === 'textblock') {
      const first = el.paragraphs[0] ?? {};
      extra = ` paragraf=${el.paragraphs.length} font=${String(first.fontFamily).split(',')[0]} size=${first.fontSize?.toFixed(1)} rot=${el.rotation ?? 0} | "${String(first.text).replace(/\n/g, '\\n').slice(0, 50)}"`;
    } else if (el.kind === 'line' || el.kind === 'arrow') {
      extra = ` points=[${el.points?.map((n) => n.toFixed(0)).join(',')}] dash=${el.dash ?? '-'} arrow=${el.headArrow ? '<' : ''}${el.tailArrow ? '>' : ''}`;
    } else {
      extra = ` fill=${el.fill ?? '-'} stroke=${el.stroke ?? '-'} dash=${el.dash ?? '-'} rot=${el.rotation ?? 0}`;
    }
    console.log(`  ${String(i).padStart(2)}. [${el.kind}] ${pos}${extra}`);
  });
});

/* ===== bandingkan dengan mentah XML slide 1 ===== */
const zip = await JSZip.loadAsync(buffer);
const rawXml = await zip.files['ppt/slides/slide1.xml'].async('text');
const doc = new DOMParser().parseFromString(rawXml, 'application/xml');

console.log('\n===== MENTAH slide1.xml — daftar shape & xfrm (EMU) =====');
const spTree = doc.getElementsByTagName('p:spTree')[0];
Array.from(spTree.children).forEach((child) => {
  const tag = child.tagName;
  const cNvPr = child.getElementsByTagName('p:cNvPr')[0];
  const name = cNvPr ? cNvPr.getAttribute('name') : '';
  const xfrm = child.getElementsByTagName('a:xfrm')[0];
  let boxText = '(tanpa xfrm)';
  if (xfrm) {
    const off = xfrm.getElementsByTagName('a:off')[0];
    const ext = xfrm.getElementsByTagName('a:ext')[0];
    const chOff = xfrm.getElementsByTagName('a:chOff')[0];
    const chExt = xfrm.getElementsByTagName('a:chExt')[0];
    boxText = `off=(${off?.getAttribute('x')},${off?.getAttribute('y')}) ext=(${ext?.getAttribute('cx')},${ext?.getAttribute('cy')})`;
    if (chOff) boxText += ` chOff=(${chOff.getAttribute('x')},${chOff.getAttribute('y')}) chExt=(${chExt?.getAttribute('cx')},${chExt?.getAttribute('cy')})`;
    if (xfrm.getAttribute('rot')) boxText += ` rot=${xfrm.getAttribute('rot')}`;
  }
  const prst = child.getElementsByTagName('a:prstGeom')[0]?.getAttribute('prst');
  console.log(`  <${tag}> name="${name}" ${prst ? `prst=${prst}` : ''} ${boxText}`);
});

// cek jenis konten lain yang mungkin belum didukung
const allTags = new Set();
const walk = (node) => {
  Array.from(node.children ?? []).forEach((c) => { allTags.add(c.tagName); walk(c); });
};
walk(doc);
console.log('\nTag unik di slide1:', Array.from(allTags).sort().join(', '));
