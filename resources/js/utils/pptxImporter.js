/**
 * pptxImporter v3 — parser .pptx (ZIP + OOXML) sisi klien dengan FIDELITY tinggi.
 *
 * Yang ditangani (sesuai kebutuhan deck nyata):
 * - Transform group bersarang (komposisi EMU akurat) + skala per-sumbu
 * - Teks per-PARAGRAF: font asli (a:latin), ukuran, bold/italic/underline,
 *   warna (srgbClr/schemeClr via tema), perataan, spasi sebelum/sesudah (spcBef/spcAft),
 *   bullet (buChar), margin kiri (marL), anchor vertikal, inset body
 * - Bentuk: rect/roundRect/ellipse + fill warna / noFill, stroke, tebal, dash (prstDash)
 * - Garis & konektor: warna, tebal, dash, panah awal/akhir (headEnd/tailEnd)
 * - Gambar (p:pic + rels) → referensi `media://` (base64 dipisah dari konva_json)
 * - Tabel (p:graphicFrame → a:tbl): lebar kolom, tinggi baris (auto-grow),
 *   teks sel per-paragraf, fill, border per sisi, merge (gridSpan/rowSpan)
 * - Background: p:bg slide → slideLayout → slideMaster (rantai warisan),
 *   plus shape non-placeholder dari layout/master sebagai layer latar (fromLayout)
 * - Field a:fld type="slidenum" → nomor slide asli
 * - Rotasi/flip, catatan pembicara, judul slide
 *
 * Hasil: { ratio, slides: [{ title, notes, bg, elements }], media }
 */
import JSZip from 'jszip';

const EMU_PER_PT = 12700;

/** Dimensi desain target — WAJIB sinkron dengan RATIO_DEFS di epCanvasEditor */
const DESIGN_DIMS = {
  '16:9': { w: 1280, h: 720 },
  '4:5': { w: 1080, h: 1350 },
  '9:16': { w: 720, h: 1280 },
  '1:1': { w: 1080, h: 1080 },
};

const THEME_DEFAULT = {
  dk1: '#000000', lt1: '#ffffff', dk2: '#44546a', lt2: '#e7e6e6',
  accent1: '#4472c4', accent2: '#ed7d31', accent3: '#a5a5a5', accent4: '#ffc000',
  accent5: '#5b9bd5', accent6: '#70ad47', hlink: '#0563c1', folHlink: '#954f72',
};

/** Mapping pola garis putus-putus OOXML → dash Konva */
const DASH_MAP = {
  solid: null,
  dot: [2, 4],
  sysDot: [2, 2],
  dash: [8, 4],
  sysDash: [4, 2],
  lgDash: [12, 4],
  dashDot: [8, 3, 2, 3],
  sysDashDot: [4, 2, 2, 2],
  dashDotDot: [8, 3, 2, 3, 2, 3],
};

/* ================= util XML ================= */
function find(el, tag) {
  return el ? el.getElementsByTagName(tag)[0] ?? null : null;
}

function findAll(el, tag) {
  return el ? Array.from(el.getElementsByTagName(tag)) : [];
}

function attr(el, name) {
  return el ? el.getAttribute(name) : null;
}

function num(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/* ================= warna ================= */
function colorFrom(container, theme) {
  if (!container) return null;
  // <a:solidFill> adalah ANAK LANGSUNG dari spPr/tcPr/rPr/ln — jangan cari
  // turunan: milik a:ln* bisa terbaca keliru sebagai fill (dan noFill jadi ikut terisi)
  const direct = Array.from(container.children ?? []).find((child) => child.tagName === 'a:solidFill');
  const solid = direct ?? null;
  if (!solid) return null;

  const srgb = find(solid, 'a:srgbClr');
  const srgbVal = attr(srgb, 'val');
  if (srgbVal) return `#${srgbVal.toLowerCase()}`;

  const scheme = find(solid, 'a:schemeClr');
  const schemeVal = attr(scheme, 'val');
  if (schemeVal) return theme[schemeVal] ?? THEME_DEFAULT[schemeVal] ?? null;

  return null;
}

function parseTheme(xmlText) {
  const map = {};
  if (!xmlText) return map;

  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const clrScheme = find(doc, 'a:clrScheme');
  if (!clrScheme) return map;

  Array.from(clrScheme.children).forEach((entry) => {
    const name = entry.tagName.replace(/^a:/, '');
    const val = attr(find(entry, 'a:srgbClr'), 'val') ?? attr(find(entry, 'a:sysClr'), 'lastClr');
    if (val) map[name] = `#${val.toLowerCase()}`;
  });

  map.bg1 = map.bg1 ?? map.lt1 ?? '#ffffff';
  map.tx1 = map.tx1 ?? map.dk1 ?? '#000000';
  map.bg2 = map.bg2 ?? map.lt2 ?? '#e7e6e6';
  map.tx2 = map.tx2 ?? map.dk2 ?? '#44546a';

  return map;
}

/** Susun stack font: nama asli deck → fallback Montserrat */
function fontStack(typeface) {
  if (!typeface) return 'Montserrat, sans-serif';
  return `${typeface}, Montserrat, sans-serif`;
}

/* ================= transform koordinat ================= */
function identityTransform() {
  return { tx: 0, ty: 0, sx: 1, sy: 1 };
}

function composeGroup(T, xfrm) {
  const off = find(xfrm, 'a:off');
  const ext = find(xfrm, 'a:ext');
  const chOff = find(xfrm, 'a:chOff');
  const chExt = find(xfrm, 'a:chExt');

  const offX = num(attr(off, 'x'));
  const offY = num(attr(off, 'y'));
  const extW = num(attr(ext, 'cx')) || 1;
  const extH = num(attr(ext, 'cy')) || 1;
  const chOffX = num(attr(chOff, 'x'));
  const chOffY = num(attr(chOff, 'y'));
  const chExtW = num(attr(chExt, 'cx')) || 1;
  const chExtH = num(attr(chExt, 'cy')) || 1;

  const gsx = extW / chExtW;
  const gsy = extH / chExtH;

  return {
    tx: T.tx + (offX - chOffX * gsx) * T.sx,
    ty: T.ty + (offY - chOffY * gsy) * T.sy,
    sx: T.sx * gsx,
    sy: T.sy * gsy,
  };
}

function readBox(sp, T, scaleX, scaleY) {
  // p:sp memakai <a:xfrm>, p:graphicFrame (tabel) memakai <p:xfrm>
  const xfrm = find(sp, 'a:xfrm') ?? find(sp, 'p:xfrm');
  if (!xfrm) return null;

  const off = find(xfrm, 'a:off');
  const ext = find(xfrm, 'a:ext');
  if (!off || !ext) return null;

  const x = num(attr(off, 'x'));
  const y = num(attr(off, 'y'));
  const w = num(attr(ext, 'cx'));
  const h = num(attr(ext, 'cy'));

  return {
    x: (T.tx + x * T.sx) * scaleX,
    y: (T.ty + y * T.sy) * scaleY,
    w: w * T.sx * scaleX,
    h: h * T.sy * scaleY,
    rotation: num(attr(xfrm, 'rot')) / 60000,
    flipH: attr(xfrm, 'flipH') === '1',
    flipV: attr(xfrm, 'flipV') === '1',
  };
}

function readStroke(ln, T, scaleX, theme) {
  if (!ln) return { stroke: null, strokeWidth: 0, dash: null };
  // <a:ln><a:prstDash val="dash"/> — prstDash adalah elemen anak, bukan atribut
  const dashRaw = attr(find(ln, 'a:prstDash'), 'val') ?? 'solid';
  return {
    stroke: colorFrom(ln, theme),
    strokeWidth: num(attr(ln, 'w'), 0) * T.sx * scaleX,
    dash: DASH_MAP[dashRaw] ?? null,
  };
}

function readArrow(el) {
  const type = attr(el, 'type') ?? 'none';
  return type && type !== 'none';
}

/** Background dari <p:bg> (solidFill / bgRef skema tema) — null bila tidak ada */
function readBg(container, theme) {
  const bgNode = find(container, 'p:bg');
  if (!bgNode) return null;

  const fromFill = colorFrom(find(bgNode, 'p:bgPr'), theme);
  if (fromFill) return fromFill;

  const scheme = find(find(bgNode, 'p:bgRef'), 'a:schemeClr');
  const schemeVal = attr(scheme, 'val');
  return schemeVal ? theme[schemeVal] ?? THEME_DEFAULT[schemeVal] ?? null : null;
}

/** Shape placeholder (title/sldNum dsb) — milik layout/master, bukan konten slide */
function isPlaceholder(el) {
  const nv =
    find(el, 'p:nvSpPr') ??
    find(el, 'p:nvPicPr') ??
    find(el, 'p:nvGrpSpPr') ??
    find(el, 'p:nvCxnSpPr') ??
    find(el, 'p:nvGraphicFramePr');
  return Boolean(nv && find(nv, 'p:ph'));
}

/* ================= teks per paragraf (multi-run) ================= */
function readRunAttrs(el, theme) {
  if (!el) return {};
  const size = num(attr(el, 'sz'), 0);
  const latin = find(el, 'a:latin');
  const typeface = attr(latin, 'typeface');
  const attrs = {};

  if (size) attrs.fontSizePt = size / 100;
  if (typeface) attrs.fontFamily = fontStack(typeface);
  if (attr(el, 'b') === '1') attrs.bold = true;
  if (attr(el, 'i') === '1') attrs.italic = true;
  if (Boolean(attr(el, 'u')) && attr(el, 'u') !== 'none') attrs.underline = true;
  if (Boolean(attr(el, 'strike')) && attr(el, 'strike') !== 'noStrike') attrs.strike = true;
  const spc = num(attr(el, 'spc'), 0); // jarak antar huruf, satuan 1/100 pt
  if (spc) attrs.letterSpacingPt = spc / 100;

  const fill = colorFrom(el, theme);
  if (fill) attrs.fill = fill;

  return attrs;
}

function countDefined(attrs) {
  return Object.values(attrs).filter((value) => value !== undefined && value !== null).length;
}

function parseParagraphs(txBody, T, ctx) {
  const { theme, scaleX, scaleY, slideNumber } = ctx;
  const bodyPr = find(txBody, 'a:bodyPr');
  const anchor = attr(bodyPr, 'anchor') ?? 't';
  const insetL = num(attr(bodyPr, 'lIns'), 91440) * T.sx * scaleX;
  const insetR = num(attr(bodyPr, 'rIns'), 91440) * T.sx * scaleX;
  const insetT = num(attr(bodyPr, 'tIns'), 45720) * T.sy * scaleY;
  const insetB = num(attr(bodyPr, 'bIns'), 45720) * T.sy * scaleY;

  let autoNumCounter = 0;
  const paragraphs = findAll(txBody, 'a:p').map((paragraph) => {
    const pPr = find(paragraph, 'a:pPr');
    const alignRaw = attr(pPr, 'algn');
    const align = alignRaw === 'ctr' ? 'center' : alignRaw === 'r' ? 'right' : 'left';
    const defRPr = find(pPr, 'a:defRPr');
    const endRPr = find(paragraph, 'a:endParaRPr');

    // bullet: karakter (buChar) atau nomor otomatis (buAutoNum)
    const buChar = find(pPr, 'a:buChar');
    const buAutoNum = find(pPr, 'a:buAutoNum');
    const buNone = Boolean(find(pPr, 'a:buNone'));
    let bullet = buChar ? attr(buChar, 'char') ?? '•' : null;
    if (buAutoNum && !buNone) {
      autoNumCounter += 1;
      bullet = `${num(attr(buAutoNum, 'startAt'), 1) + autoNumCounter - 1}.`;
    } else {
      autoNumCounter = 0;
    }
    const marL = num(attr(pPr, 'marL'), 0) * T.sx * scaleX;
    // indent = offset baris pertama (negatif → hanging indent untuk bullet)
    const indent = num(attr(pPr, 'indent'), 0) * T.sx * scaleX;

    // spasi paragraf (spcPts = 1/100 pt)
    const spcBefEl = find(find(pPr, 'a:spcBef'), 'a:spcPts');
    const spcAftEl = find(find(pPr, 'a:spcAft'), 'a:spcPts');
    const spcBef = (num(attr(spcBefEl, 'val'), 0) / 100) * EMU_PER_PT * T.sy * scaleY;
    const spcAft = (num(attr(spcAftEl, 'val'), 0) / 100) * EMU_PER_PT * T.sy * scaleY;

    // jarak antar baris (a:lnSpc → spcPct relatif 1.2, atau spcPts absolut)
    const lnSpc = find(pPr, 'a:lnSpc');
    const spcPct = find(lnSpc, 'a:spcPct');
    const spcPts = find(lnSpc, 'a:spcPts');
    const lineHeightFactor = spcPct ? 1.2 * (num(attr(spcPct, 'val'), 100000) / 100000) : 1.2;
    const lineHeightPx = spcPts ? (num(attr(spcPts, 'val'), 0) / 100) * EMU_PER_PT * T.sy * scaleY : null;

    // kumpulkan run + <a:br/> + field berurutan
    const rawRuns = [];
    Array.from(paragraph.children ?? []).forEach((child) => {
      const tag = child.tagName;
      if (tag === 'a:r') {
        rawRuns.push({ text: find(child, 'a:t')?.textContent ?? '', attrs: readRunAttrs(find(child, 'a:rPr'), theme) });
      } else if (tag === 'a:br') {
        rawRuns.push({ text: '\n', br: true, attrs: {} });
      } else if (tag === 'a:fld') {
        // field OOXML — type="slidenum" diganti nomor slide asli (bukan teks placeholder)
        const fldType = attr(child, 'type') ?? '';
        const raw = find(child, 'a:t')?.textContent ?? '';
        const text = fldType === 'slidenum' && slideNumber ? String(slideNumber) : raw;
        rawRuns.push({ text, attrs: readRunAttrs(find(child, 'a:rPr'), theme) });
      }
    });

    // gaya turunan paragraf: run ter-"kaya" → defRPr → endParaRPr → default
    const richest = [...rawRuns].sort((a, b) => countDefined(b.attrs) - countDefined(a.attrs))[0]?.attrs ?? {};
    const inherited = {
      fontSizePt: 18,
      fontFamily: 'Montserrat, sans-serif',
      fill: '#0f172a',
      ...readRunAttrs(defRPr, theme),
      ...readRunAttrs(endRPr, theme),
      ...richest,
    };

    const runs = rawRuns.map((run) => ({
      text: run.text,
      br: Boolean(run.br),
      fontSizePt: run.attrs.fontSizePt ?? inherited.fontSizePt,
      fontFamily: run.attrs.fontFamily ?? inherited.fontFamily,
      fill: run.attrs.fill ?? inherited.fill,
      // bold/italic/underline/strike TIDAK diwariskan antar run — hanya atribut eksplisit
      bold: run.attrs.bold === true,
      italic: run.attrs.italic === true,
      underline: run.attrs.underline === true,
      strike: run.attrs.strike === true,
      letterSpacing:
        (run.attrs.letterSpacingPt ?? inherited.letterSpacingPt ?? 0) * EMU_PER_PT * T.sx * scaleX,
    }));

    const mergedText = runs.map((run) => run.text).join('');
    const firstStyle = runs[0] ?? {};
    const finalText = bullet && !buNone ? `${bullet} ${mergedText}` : mergedText;
    if (bullet && !buNone && runs.length) {
      runs[0] = { ...runs[0], text: `${bullet} ${runs[0].text}` };
    }

    return {
      text: finalText,
      align,
      fontSizePt: firstStyle.fontSizePt ?? inherited.fontSizePt,
      fontFamily: firstStyle.fontFamily ?? inherited.fontFamily,
      fill: firstStyle.fill ?? inherited.fill,
      bold: firstStyle.bold === true,
      italic: firstStyle.italic === true,
      underline: firstStyle.underline === true,
      strike: firstStyle.strike === true,
      letterSpacing: firstStyle.letterSpacing ?? 0,
      runs,
      marL,
      indent,
      spcBef,
      spcAft,
      lineHeightFactor,
      lineHeightPx,
    };
  });

  return { paragraphs, anchor, insets: { insetL, insetR, insetT, insetB } };
}

/** Susun posisi vertikal paragraf (termasuk anchor tengah/bawah) */
function layoutParagraphs(paragraphs, anchor, insets, box, scaleY) {
  const runPx = (run) => (run.fontSizePt ?? 18) * EMU_PER_PT * scaleY;

  let cursor = 0;
  const items = paragraphs.map((p) => {
    const runs = (p.runs ?? []).map((run) => ({ ...run, fontSize: runPx(run) }));
    const maxFont = Math.max(1, ...runs.map((run) => run.fontSize), (p.fontSizePt ?? 18) * EMU_PER_PT * scaleY);
    const lineCount = Math.max(1, p.text.split('\n').length);
    const lineHeight = p.lineHeightPx ?? maxFont * (p.lineHeightFactor ?? 1.2);
    const height = lineCount * lineHeight;

    const item = {
      text: p.text,
      align: p.align,
      fontSize: (p.fontSizePt ?? 18) * EMU_PER_PT * scaleY,
      fontFamily: p.fontFamily,
      fill: p.fill,
      bold: p.bold,
      italic: p.italic,
      underline: p.underline,
      strike: p.strike,
      letterSpacing: p.letterSpacing ?? 0,
      lineHeightFactor: p.lineHeightFactor ?? 1.2,
      lineHeightPx: p.lineHeightPx ?? null,
      indent: p.indent ?? 0,
      marL: p.marL,
      spcBef: p.spcBef,
      spcAft: p.spcAft,
      runs: runs.map((run) => ({
        text: run.text,
        br: run.br,
        fontSize: run.fontSize,
        fontFamily: run.fontFamily,
        fill: run.fill,
        bold: run.bold,
        italic: run.italic,
        underline: run.underline,
        strike: run.strike,
        letterSpacing: run.letterSpacing ?? 0,
      })),
      x: insets.insetL + p.marL,
      relY: cursor + p.spcBef,
      widthPx: Math.max(20, box.w - insets.insetL - insets.insetR - p.marL),
      height,
    };
    cursor = item.relY + height + p.spcAft;
    return item;
  });

  const totalH = cursor;
  let shiftY = insets.insetT;
  if (anchor === 'ctr') shiftY += Math.max(0, (box.h - insets.insetT - insets.insetB - totalH) / 2);
  else if (anchor === 'b') shiftY += Math.max(0, box.h - insets.insetT - insets.insetB - totalH);

  return items.map((item) => ({ ...item, y: item.relY + shiftY }));
}

/* ================= shape & gambar & garis ================= */
function parseShape(sp, T, ctx) {
  const { theme, scaleX, scaleY } = ctx;
  const box = readBox(sp, T, scaleX, scaleY);
  if (!box) return [];

  const out = [];
  const spPr = find(sp, 'p:spPr');
  const geom = find(spPr, 'a:prstGeom');
  const prst = attr(geom, 'prst') ?? 'rect';
  const fill = colorFrom(spPr, theme);
  const { stroke, strokeWidth, dash } = readStroke(find(spPr, 'a:ln'), T, scaleX, theme);
  const ln = find(spPr, 'a:ln');
  const hasArrow = ln && (readArrow(find(ln, 'a:headEnd')) || readArrow(find(ln, 'a:tailEnd')));

  const txBody = find(sp, 'p:txBody');
  const textData = txBody
    ? parseParagraphs(txBody, T, ctx)
    : { paragraphs: [], anchor: 't', insets: { insetL: 0, insetR: 0, insetT: 0, insetB: 0 } };
  const hasText = textData.paragraphs.some((p) => p.text.trim());
  const isConnector = prst === 'line' || prst === 'straightConnector1';

  // garis yang diekspresikan sebagai shape (prst=line)
  if (isConnector) {
    let [x1, y1, x2, y2] = [box.x, box.y, box.x + box.w, box.y + box.h];
    if (box.flipH) [x1, x2] = [x2, x1];
    if (box.flipV) [y1, y2] = [y2, y1];
    out.push({
      kind: hasArrow ? 'arrow' : 'line',
      points: [x1, y1, x2, y2],
      stroke: stroke ?? '#0f172a',
      strokeWidth: strokeWidth || 2,
      dash,
      headArrow: ln ? readArrow(find(ln, 'a:headEnd')) : false,
      tailArrow: ln ? readArrow(find(ln, 'a:tailEnd')) : false,
    });
    return out;
  }

  // bentuk berwarna / bergaris
  if (fill || stroke) {
    out.push({
      kind: prst === 'ellipse' ? 'ellipse' : 'rect',
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      fill: fill ?? 'transparent',
      stroke: stroke ?? 'transparent',
      strokeWidth: strokeWidth ?? 0,
      dash,
      radius: prst.startsWith('round') ? Math.min(box.w, box.h) * 0.12 : 0,
      rotation: box.rotation,
    });
  }

  // blok teks per paragraf
  if (hasText) {
    const laidOut = layoutParagraphs(textData.paragraphs, textData.anchor, textData.insets, box, scaleY);
    out.push({
      kind: 'textblock',
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      rotation: box.rotation,
      anchor: textData.anchor,
      insets: textData.insets,
      paragraphs: laidOut.map((item) => ({
        ...item,
        x: box.x + item.x,
        y: box.y + item.y,
      })),
    });
  }

  return out;
}

function parsePicture(pic, T, ctx) {
  const { relsMap, mediaMap, zip, mediaCache } = ctx;
  const box = readBox(pic, T, ctx.scaleX, ctx.scaleY);
  if (!box) return [];

  const blip = find(pic, 'a:blip');
  const embedId = attr(blip, 'r:embed') ?? attr(blip, 'embed');
  const target = relsMap[embedId];
  if (!target) return [];

  const path = normalizeTarget(target);
  const key = `media://${path.split('/').pop()}`;

  if (!mediaCache[key]) {
    mediaCache[key] = (async () => {
      const file = zip.files[path];
      if (!file) return null;
      const base64 = await file.async('base64');
      const ext = path.split('.').pop().toLowerCase();
      const mime =
        ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      mediaMap[key] = `data:${mime};base64,${base64}`;
    })();
  }

  return [{ kind: 'image', x: box.x, y: box.y, w: box.w, h: box.h, src: key, rotation: box.rotation }];
}

function parseConnector(cxnSp, T, ctx) {
  const { theme, scaleX } = ctx;
  const box = readBox(cxnSp, T, scaleX, ctx.scaleY);
  if (!box) return [];

  const ln = find(cxnSp, 'p:spPr') ? find(find(cxnSp, 'p:spPr'), 'a:ln') : find(cxnSp, 'a:ln');
  const { stroke, strokeWidth, dash } = readStroke(ln, T, scaleX, theme);
  const headArrow = ln ? readArrow(find(ln, 'a:headEnd')) : false;
  const tailArrow = ln ? readArrow(find(ln, 'a:tailEnd')) : false;

  let [x1, y1, x2, y2] = [box.x, box.y, box.x + box.w, box.y + box.h];
  if (box.flipH) [x1, x2] = [x2, x1];
  if (box.flipV) [y1, y2] = [y2, y1];

  return [
    {
      kind: headArrow || tailArrow ? 'arrow' : 'line',
      points: [x1, y1, x2, y2],
      stroke: stroke ?? '#0f172a',
      strokeWidth: strokeWidth || 2,
      dash,
      headArrow,
      tailArrow,
    },
  ];
}

/* ================= tabel (p:graphicFrame → a:tbl) ================= */
function parseTable(frame, T, ctx) {
  const { theme, scaleX, scaleY } = ctx;
  const tbl = find(frame, 'a:tbl');
  if (!tbl) return []; // graphicFrame non-tabel (chart/diagram) belum didukung

  // graphicFrame memakai <p:xfrm><a:off/></p:xfrm> — beda namespace dari a:xfrm
  const xfrm = find(frame, 'p:xfrm') ?? find(frame, 'a:xfrm');
  const off = find(xfrm, 'a:off');
  const x0 = (T.tx + num(attr(off, 'x')) * T.sx) * scaleX;
  const y0 = (T.ty + num(attr(off, 'y')) * T.sy) * scaleY;

  const cols = findAll(find(tbl, 'a:tblGrid'), 'a:gridCol').map(
    (col) => num(attr(col, 'w')) * T.sx * scaleX
  );
  const rowNodes = findAll(tbl, 'a:tr');
  const rows = rowNodes.map((tr) => num(attr(tr, 'h')) * T.sy * scaleY);
  if (!cols.length || !rows.length) return [];

  const tableFill = colorFrom(find(tbl, 'a:tblPr'), theme);
  const rowY = [y0];
  rows.forEach((h, index) => rowY.push(rowY[index] + h));

  // 1) baca setiap sel: posisi grid, merge, gaya, teks
  const parsed = [];
  rowNodes.forEach((tr, r) => {
    let c = 0;
    Array.from(tr.children ?? []).forEach((tc) => {
      if (tc.tagName !== 'a:tc') return;
      const tcPr = find(tc, 'a:tcPr');
      const colSpan = Math.max(1, num(attr(tcPr, 'gridSpan'), 1));
      const rowSpan = Math.max(1, num(attr(tcPr, 'rowSpan'), 1));
      const continuation = attr(tcPr, 'hMerge') === '1' || attr(tcPr, 'vMerge') === '1';

      if (!continuation) {
        const cw = cols.slice(c, c + colSpan).reduce((sum, w) => sum + w, 0);
        const ch = rows.slice(r, r + rowSpan).reduce((sum, h) => sum + h, 0);
        const x = x0 + cols.slice(0, c).reduce((sum, w) => sum + w, 0);

        // margin sel (tcPr, satuan EMU) menimpa default bodyPr yang sudah ter-skala
        const txBody = find(tc, 'a:txBody');
        const textData = txBody
          ? parseParagraphs(txBody, T, ctx)
          : { paragraphs: [], anchor: 't', insets: { insetL: 0, insetR: 0, insetT: 0, insetB: 0 } };
        const insets = {
          insetL: attr(tcPr, 'marL') == null ? textData.insets.insetL : num(attr(tcPr, 'marL')) * T.sx * scaleX,
          insetR: attr(tcPr, 'marR') == null ? textData.insets.insetR : num(attr(tcPr, 'marR')) * T.sx * scaleX,
          insetT: attr(tcPr, 'marT') == null ? textData.insets.insetT : num(attr(tcPr, 'marT')) * T.sy * scaleY,
          insetB: attr(tcPr, 'marB') == null ? textData.insets.insetB : num(attr(tcPr, 'marB')) * T.sy * scaleY,
        };

        // border per sisi — bila seragam cukup 1 stroke di kotak sel
        const edgeOf = (tag) => {
          const found = readStroke(find(tcPr, tag), T, scaleX, theme);
          return found.stroke ? found : null;
        };
        const edges = {
          l: edgeOf('a:lnL'),
          r: edgeOf('a:lnR'),
          t: edgeOf('a:lnT'),
          b: edgeOf('a:lnB'),
        };
        const present = [edges.l, edges.r, edges.t, edges.b].filter(Boolean);
        const uniform =
          present.length > 1 &&
          present.every((e) => e.stroke === present[0].stroke && e.strokeWidth === present[0].strokeWidth);
        const main = present.length === 1 ? present[0] : uniform ? present[0] : null;

        parsed.push({
          row: r,
          col: c,
          rowSpan,
          colSpan,
          x,
          y: rowY[r],
          w: cw,
          h: ch,
          fill: colorFrom(tcPr, theme) ?? tableFill ?? 'transparent',
          stroke: main?.stroke ?? null,
          strokeWidth: main?.strokeWidth ?? 0,
          dash: main?.dash ?? null,
          edges: main ? null : edges,
          anchor: attr(tcPr, 'anchor') ?? 't',
          insets,
          paragraphs: textData.paragraphs,
        });
      }
      c += colSpan;
    });
  });

  // 2) baris tumbuh mengikuti tinggi teks (seperti perilaku PowerPoint)
  const needH = (cell) => {
    const laid = layoutParagraphs(cell.paragraphs, 't', cell.insets, { w: cell.w, h: cell.h }, scaleY);
    const last = laid[laid.length - 1];
    return last ? last.y + last.height + cell.insets.insetB : 0;
  };
  parsed.forEach((cell) => {
    const need = needH(cell);
    const spanH = rows.slice(cell.row, cell.row + cell.rowSpan).reduce((sum, h) => sum + h, 0);
    if (need > spanH) rows[cell.row + cell.rowSpan - 1] += need - spanH;
  });

  // 3) layout final: posisi paragraf absolut (anchor t/ctr/b pada tinggi baris final)
  const rowYFinal = [y0];
  rows.forEach((h, index) => rowYFinal.push(rowYFinal[index] + h));
  const cells = parsed.map((cell) => {
    const y = rowYFinal[cell.row];
    const h = rows.slice(cell.row, cell.row + cell.rowSpan).reduce((sum, v) => sum + v, 0);
    const laid = layoutParagraphs(cell.paragraphs, cell.anchor, cell.insets, { w: cell.w, h }, scaleY);
    const { paragraphs, ...rest } = cell;
    return {
      ...rest,
      y,
      h,
      paragraphs: laid.map((item) => ({ ...item, x: cell.x + item.x, y: y + item.y })),
    };
  });

  return [
    {
      kind: 'table',
      x: x0,
      y: y0,
      w: cols.reduce((sum, w) => sum + w, 0),
      h: rows.reduce((sum, h) => sum + h, 0),
      rotation: num(attr(xfrm, 'rot')) / 60000,
      cols,
      rows,
      cells,
    },
  ];
}

function parseTree(container, T, ctx) {
  const out = [];
  // elemen layout/master menjadi layer latar — ditandai dariLayout
  const push = (list) =>
    out.push(...(ctx.fromLayout ? list.map((el) => ({ ...el, fromLayout: true })) : list));

  Array.from(container.children ?? []).forEach((child) => {
    const tag = child.tagName;
    if (ctx.skipPlaceholders && isPlaceholder(child)) return;

    if (tag === 'p:sp') push(parseShape(child, T, ctx));
    else if (tag === 'p:pic') push(parsePicture(child, T, ctx));
    else if (tag === 'p:cxnSp') push(parseConnector(child, T, ctx));
    else if (tag === 'p:graphicFrame') push(parseTable(child, T, ctx));
    else if (tag === 'p:grpSp') {
      const xfrm = find(find(child, 'p:grpSpPr'), 'a:xfrm');
      if (xfrm) push(parseTree(child, composeGroup(T, xfrm), ctx));
    }
  });

  return out;
}

/* ================= util paket ================= */
function normalizeTarget(target) {
  const cleaned = target.replace(/^\.\//, '').replace(/^\//, '');
  if (cleaned.startsWith('../')) return `ppt/${cleaned.replace(/^\.\.\//, '')}`;
  return cleaned.startsWith('ppt/') ? cleaned : `ppt/${cleaned}`;
}

function parseRels(xmlText) {
  const map = {};
  if (!xmlText) return map;
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  findAll(doc, 'Relationship').forEach((rel) => {
    map[attr(rel, 'Id')] = attr(rel, 'Target');
  });
  return map;
}

function detectRatio(cx, cy) {
  const value = cx / cy;
  const candidates = { '16:9': 16 / 9, '9:16': 9 / 16, '4:5': 4 / 5, '1:1': 1 };
  let best = '16:9';
  let bestDiff = Infinity;
  Object.entries(candidates).forEach(([key, ratio]) => {
    const diff = Math.abs(value - ratio);
    if (diff < bestDiff) {
      best = key;
      bestDiff = diff;
    }
  });
  return best;
}

/**
 * Impor file .pptx → { ratio, slides: [{ title, notes, bg, elements }], media }
 */
export async function importPptx(file) {
  const zip = await JSZip.loadAsync(file);

  let slideW = 12192000;
  let slideH = 6858000;
  const presentationXml = await zip.files['ppt/presentation.xml']?.async('text');
  if (presentationXml) {
    const doc = new DOMParser().parseFromString(presentationXml, 'application/xml');
    const sldSz = find(doc, 'p:sldSz');
    if (sldSz) {
      slideW = num(attr(sldSz, 'cx'), slideW);
      slideH = num(attr(sldSz, 'cy'), slideH);
    }
  }

  const ratio = detectRatio(slideW, slideH);
  const target = DESIGN_DIMS[ratio] ?? DESIGN_DIMS['16:9'];
  const scaleX = target.w / slideW;
  const scaleY = target.h / slideH;

  const theme = parseTheme(await zip.files['ppt/theme/theme1.xml']?.async('text'));

  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => num(a.match(/(\d+)/)?.[1]) - num(b.match(/(\d+)/)?.[1]));

  const mediaMap = {};
  const mediaCache = {};
  const slides = [];

  const makeCtx = (extra = {}) => ({
    theme,
    scaleX,
    scaleY,
    relsMap: {},
    mediaMap,
    zip,
    mediaCache,
    slideNumber: null,
    skipPlaceholders: false,
    fromLayout: false,
    ...extra,
  });

  // layout & master dimuat sekali per path — sumber background & layer latar
  const layoutCache = {};
  const masterCache = {};

  const loadLayout = (path) => {
    if (!path || !zip.files[path]) return Promise.resolve(null);
    if (!layoutCache[path]) {
      layoutCache[path] = (async () => {
        const xml = await zip.files[path].async('text');
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const relsPath = path.replace(/([^/]+)$/, '_rels/$1.rels');
        const relsMap = parseRels(await zip.files[relsPath]?.async('text'));
        const masterTarget = Object.values(relsMap).find((relTarget) =>
          /slideMaster\d+\.xml$/.test(relTarget ?? '')
        );
        const tree = find(doc, 'p:spTree');
        return {
          bg: readBg(doc, theme),
          showMasterSp: attr(find(doc, 'p:sldLayout'), 'showMasterSp') !== '0',
          masterPath: masterTarget ? normalizeTarget(masterTarget) : null,
          elements: tree
            ? parseTree(tree, identityTransform(), makeCtx({ relsMap, skipPlaceholders: true, fromLayout: true }))
            : [],
        };
      })();
    }
    return layoutCache[path];
  };

  const loadMaster = (path) => {
    if (!path || !zip.files[path]) return Promise.resolve(null);
    if (!masterCache[path]) {
      masterCache[path] = (async () => {
        const xml = await zip.files[path].async('text');
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const relsPath = path.replace(/([^/]+)$/, '_rels/$1.rels');
        const relsMap = parseRels(await zip.files[relsPath]?.async('text'));
        const tree = find(doc, 'p:spTree');
        return {
          bg: readBg(doc, theme),
          elements: tree
            ? parseTree(tree, identityTransform(), makeCtx({ relsMap, skipPlaceholders: true, fromLayout: true }))
            : [],
        };
      })();
    }
    return masterCache[path];
  };

  for (let i = 0; i < slidePaths.length; i += 1) {
    const path = slidePaths[i];
    const slideXml = await zip.files[path].async('text');
    const doc = new DOMParser().parseFromString(slideXml, 'application/xml');

    const relsPath = path.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels';
    const relsMap = parseRels(await zip.files[relsPath]?.async('text'));

    // warisan: slide → layout → master
    const layoutTarget = Object.values(relsMap).find((relTarget) =>
      /slideLayouts\/slideLayout\d+\.xml$/.test(relTarget ?? '')
    );
    const layout = await loadLayout(layoutTarget ? normalizeTarget(layoutTarget) : null);
    const master =
      layout && layout.showMasterSp !== false ? await loadMaster(layout.masterPath) : null;

    const spTree = find(doc, 'p:spTree');
    const slideElements = spTree
      ? parseTree(spTree, identityTransform(), makeCtx({ relsMap, slideNumber: i + 1 }))
      : [];

    // urutan z: master (paling belakang) → layout → isi slide
    const elements = [...(master?.elements ?? []), ...(layout?.elements ?? []), ...slideElements];

    const bg = readBg(doc, theme) ?? layout?.bg ?? master?.bg ?? null;

    const firstText = elements
      .filter((el) => !el.fromLayout)
      .flatMap((el) => (el.kind === 'textblock' ? el.paragraphs : []))
      .find((p) => p.text.trim().length > 2);
    const title = firstText
      ? firstText.text.trim().replace(/\s+/g, ' ').slice(0, 48)
      : `Slide Impor ${i + 1}`;

    const notesPath = `ppt/notesSlides/notesSlide${i + 1}.xml`;
    let notes = '';
    if (zip.files[notesPath]) {
      const notesXml = await zip.files[notesPath].async('text');
      const notesDoc = new DOMParser().parseFromString(notesXml, 'application/xml');
      notes = findAll(notesDoc, 'a:t').map((node) => node.textContent).join(' ').trim();
    }

    slides.push({ title, notes, bg, elements });
  }

  await Promise.all(Object.values(mediaCache));

  return { ratio, slideSize: { w: slideW, h: slideH }, slides, media: mediaMap };
}
