/**
 * Smoke test render Konva hasil impor PPTX (node scripts/test-ep-render.mjs).
 * Menggabungkan parser (pptxImporter) dengan konverter node Konva nyata
 * (epCanvasEditor.serializeDescriptors) lalu memvalidasi struktur kanvas:
 * tabel (Rect per sel + teks), elemen layout terkunci (ep-locked), dan
 * round-trip Konva.Node.create.
 *
 * Konteks canvas 2D di-stub karena jsdom tanpa paket `canvas` tidak
 * menyediakan getContext — yang kita uji di sini struktur, bukan piksel.
 */
import JSZip from 'jszip';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><html><body></body></html>');
globalThis.window = window;
globalThis.document = window.document;
globalThis.DOMParser = window.DOMParser;
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });

/* stub 2D context secukupnya untuk pengukuran teks & hit-color Konva */
function installCanvasStub(win) {
  const noop = () => {};
  const makeCtx = (canvas) =>
    new Proxy(
      {
        canvas,
        measureText: (text) => ({ width: String(text).length * 8 }),
        getImageData: () => ({ data: [0, 0, 0, 0] }),
        createLinearGradient: () => ({ addColorStop: noop }),
        createRadialGradient: () => ({ addColorStop: noop }),
        createPattern: () => ({}),
        getLineDash: () => [],
      },
      {
        get(target, prop) {
          return prop in target ? target[prop] : noop;
        },
        set(target, prop, value) {
          target[prop] = value;
          return true;
        },
      }
    );
  win.HTMLCanvasElement.prototype.getContext = function getContext() {
    if (!this.__stubCtx) this.__stubCtx = makeCtx(this);
    return this.__stubCtx;
  };
  win.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
}
installCanvasStub(window);

const { importPptx } = await import('../resources/js/utils/pptxImporter.js');
const { nodeFromDescriptor, serializeDescriptors } = await import('../resources/js/components/epCanvasEditor.js');
const Konva = (await import('konva')).default;

/* ---------- fixture mini: 1 slide (tabel) + 1 layout (bg + footer) ---------- */
const theme = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="T">
  <a:themeElements><a:clrScheme name="T">
    <a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>
    <a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>
    <a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2>
    <a:accent1><a:srgbClr val="FF0000"/></a:accent1><a:accent2><a:srgbClr val="00B050"/></a:accent2>
    <a:accent3><a:srgbClr val="0070C0"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4>
    <a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6>
  </a:clrScheme></a:themeElements>
</a:theme>`;

const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

const cell = (text, extra = '') => `<a:tc>
  <a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1400"/><a:t>${text}</a:t></a:r></a:p></a:txBody>
  <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr"${extra ? ` ${extra}` : ''}>
    <a:lnL w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnL>
    <a:lnR w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnR>
    <a:lnT w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnT>
    <a:lnB w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnB>
    <a:solidFill><a:srgbClr val="EFE6D6"/></a:solidFill>
  </a:tcPr>
</a:tc>`;

const slide1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:graphicFrame>
      <p:nvGraphicFramePr><p:cNvPr id="10" name="Tabel"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>
      <p:xfrm><a:off x="1000000" y="1000000"/><a:ext cx="4000000" cy="800000"/></p:xfrm>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl>
        <a:tblPr><a:noFill/><a:tableStyleId>{X}</a:tableStyleId></a:tblPr>
        <a:tblGrid><a:gridCol w="2000000"/><a:gridCol w="2000000"/></a:tblGrid>
        <a:tr h="400000">${cell('Sel A1', 'gridSpan="2"')}${''}</a:tr>
        <a:tr h="400000">${cell('Sel B1')}${cell('Sel B2')}</a:tr>
      </a:tbl></a:graphicData></a:graphic>
    </p:graphicFrame>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="20" name="Teks"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="6000000" y="1000000"/><a:ext cx="3000000" cy="2400000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr anchor="ctr" lIns="0" rIns="0" tIns="0" bIns="0"/><a:lstStyle/>
        <a:p><a:r><a:rPr lang="id-ID" sz="1800"/><a:t>Paragraf pertama yang cukup panjang untuk </a:t></a:r><a:r><a:rPr lang="id-ID" sz="1800" b="1"/><a:t>dibungkus ke beberapa baris</a:t></a:r><a:r><a:rPr lang="id-ID" sz="1800"/><a:t> di dalam kotak ini</a:t></a:r></a:p>
        <a:p><a:pPr marL="200000" indent="-200000"><a:spcBef><a:spcPts val="1200"/></a:spcBef><a:buChar char="•"/></a:pPr><a:r><a:rPr lang="id-ID" sz="1800"/><a:t>Item bullet</a:t></a:r></a:p>
      </p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;

const layout1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="custom" preserve="1">
  <p:cSld name="L"><p:bg><p:bgPr><a:solidFill><a:srgbClr val="F7F1E6"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="6400800"/><a:ext cx="3000000" cy="274320"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1200"/><a:t>Footer Layout</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

const zip = new JSZip();
zip.file('ppt/presentation.xml', presentation);
zip.file('ppt/theme/theme1.xml', theme);
zip.file('ppt/slides/slide1.xml', slide1);
zip.file('ppt/slideLayouts/slideLayout1.xml', layout1);
zip.file('ppt/slides/_rels/slide1.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdL" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`);
const deck = await zip.generateAsync({ type: 'nodebuffer' });

/* ---------- jalankan parser → konverter Konva ---------- */
const parsed = await importPptx(deck);
const slide = parsed.slides[0];
const json = serializeDescriptors(slide.elements);
const tree = typeof json === 'string' ? JSON.parse(json) : json;

const S = 1280 / 12192000;
const flat = (node, out = []) => {
  out.push(node);
  (node.children ?? []).forEach((child) => flat(child, out));
  return out;
};
const all = flat(tree);
const groups = all.filter((n) => n.className === 'Group');
const rects = all.filter((n) => n.className === 'Rect');

// grup tabel = grup yang punya child Rect
const tabelGroup = groups.find((g) => (g.children ?? []).some((c) => c.className === 'Rect'));
const tabel = slide.elements.find((el) => el.kind === 'table');
const selA1 = tabel.cells.find((c) => c.row === 0 && c.col === 0);
const footer = slide.elements.find((el) => el.fromLayout);

// node langsung: elemen layout harus terkunci
const footerNode = nodeFromDescriptor(footer);

// round-trip Konva
const back = Konva.Node.create(json);
const backTabel = Array.from(back.getChildren()).find(
  (n) => n.getClassName() === 'Group' && n.getChildren().some((c) => c.getClassName() === 'Rect')
);
const backTeksA1 = backTabel
  ? Array.from(backTabel.find('Text')).find((n) => n.text().includes('Sel A1'))
  : null;
const backLocked = back.find('.ep-locked');

// teks: wrap lintas run, tumpukan antar paragraf, hanging indent
// (cari textblock slide berisi "Paragraf pertama" — footer layout juga berupa grup teks)
const teksGroup = all.find(
  (n) =>
    n.className === 'Group' &&
    (n.children ?? []).some(
      (c) => c.className === 'Group' && c.attrs?.name === 'ep-paragraph' && (c.attrs?.plainText ?? '').includes('Paragraf pertama')
    )
);
const paraGroups = teksGroup
  ? (teksGroup.children ?? []).filter((c) => c.className === 'Group' && c.attrs?.name === 'ep-paragraph')
  : [];
const segsOf = (g) => (g?.children ?? []).filter((c) => c.className === 'Text');
const [para1, para2] = paraGroups;
const jumlahBaris = new Set(segsOf(para1).map((t) => Math.round(t.attrs.y))).size;
const ekstensi = (g) => segsOf(g).reduce((m, t) => Math.max(m, t.attrs.y + (t.attrs.fontSize ?? 0)), 0);

const checks = [
  ['[tabel] grup tabel terbentuk', Boolean(tabelGroup)],
  ['[tabel] Rect per sel (3 sel)', rects.filter((r) => (r.attrs.fill ?? '') === '#efe6d6').length === 3],
  ['[tabel] border sel → stroke rect', rects.some((r) => r.attrs.stroke === '#e3d8c5' && r.attrs.strokeWidth > 0)],
  ['[tabel] teks sel jadi Konva.Text', Boolean(backTeksA1)],
  ['[tabel] posisi X teks sel (inset 91440 EMU)', backTeksA1 && Math.abs(backTeksA1.getAbsolutePosition().x - (selA1.x + 91440 * S)) < 1],
  ['[tabel] grup tabel bisa digerakkan', tabelGroup?.attrs?.draggable === true],
  ['[teks] wrap lintas run → ≥2 baris', jumlahBaris >= 2],
  ['[teks] paragraf TIDAK menumpuk', para1 && para2 && para2.attrs.y >= para1.attrs.y + ekstensi(para1) - 0.5],
  ['[teks] anchor ctr geser ke tengah', para1 && para1.attrs.y > 1],
  ['[teks] isi muat di dalam kotak', para2 && para2.attrs.y + ekstensi(para2) <= 2400000 * S + 0.5],
  ['[teks] hanging indent bullet (x=0)', segsOf(para2)[0] && Math.abs(segsOf(para2)[0].attrs.x ?? 0) < 1],
  ['[teks] plainText tersimpan untuk edit', (para1?.attrs?.plainText ?? '').includes('Paragraf pertama')],
  ['[layout] footer jadi node terkunci', footerNode.name() === 'ep-locked' && footerNode.draggable() === false && footerNode.listening() === false],
  ['[layout] bg layout terbaca', slide.bg === '#f7f1e6'],
  ['[roundtrip] struktur anak utuh', back.getChildren().length === tree.children.length],
  ['[roundtrip] grup tabel utuh', Boolean(backTabel)],
  ['[roundtrip] nama ep-locked tersimpan', backLocked.length >= 1],
];

let failed = 0;
checks.forEach(([name, ok]) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed += 1;
});

if (failed > 0) {
  console.error(`\n${failed} pemeriksaan GAGAL`);
  process.exit(1);
}
console.log(`\nSemua ${checks.length} pemeriksaan LULUS ✓`);
