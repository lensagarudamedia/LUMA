/**
 * epCanvasEditor — Full-screen Konva.js slide editor (ala Google Slides).
 * Referensi: docs/KONVA_EDITOR_SPEC.md
 *
 * ATURAN WAJIB (KONVA_EDITOR_SPEC §2):
 * - Konva.Stage / Konva.Layer / Konva.Transformer disimpan di variabel MODULE
 *   di bawah ini — JANGAN pernah dipindah ke objek `return { ... }` Alpine.
 * - Hasil kerja disimpan ke localStorage['lensagram_ep_{planId}_revisions'].
 * - Thumbnail ringan via stage.toDataURL({ pixelRatio: 0.25 }).
 * - Jangan simpan base64 resolusi tinggi di dalam konva_json — simpan sebagai
 *   referensi `media://...` / URL; base64 hidup terpisah di peta media.
 * - Filmstrip HANYA memakai metadata ep_slides + thumbnail_url (tanpa konva_json).
 */
import Konva from 'konva';
import {
  clients,
  divisions,
  editorialPlans,
  epSlideRevisions,
  epSlides,
  tasks,
  users,
} from '../mocks/lensagramMock.js';
import { syncSlideTitle } from '../utils/titleSync.js';
import { importPptx } from '../utils/pptxImporter.js';

/* ============================================================
 * MODULE SCOPE — referensi Konva NON-reaktif (di luar Alpine)
 * ========================================================== */
let stage = null;
let bgLayer = null;
let contentLayer = null;
let transformerLayer = null;
let transformer = null;
let bgRect = null;
let history = [];
let historyIndex = -1;
let clipboard = null; // salinan node (JSON) untuk copy/paste
let MEDIA = {}; // peta media:// → data URL (bukan di konva_json)

/** Dimensi desain per rasio aspek */
const RATIO_DEFS = {
  '16:9': { w: 1280, h: 720 },
  '4:5': { w: 1080, h: 1350 },
  '9:16': { w: 720, h: 1280 },
  '1:1': { w: 1080, h: 1080 },
};

const SNAP_GRID = 8;

const slidesKey = (planId) => `lensagram_ep_${planId}_slides`;
const revisionsKey = (planId) => `lensagram_ep_${planId}_revisions`;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* kuota penuh — abaikan */
  }
}

function serializeContent() {
  return contentLayer ? contentLayer.toJSON() : null;
}

function resolveSrc(src) {
  if (!src) return null;
  return src.startsWith('media://') ? MEDIA[src] ?? null : src;
}

/** Muat ulang <img> pada node Konva.Image setelah restore/import */
function hydrateImages() {
  if (!contentLayer) return;
  contentLayer.find('Image').forEach((node) => {
    if (node.image()) return;
    const resolved = resolveSrc(node.getAttr('src'));
    if (!resolved) return;
    const img = new window.Image();
    img.onload = () => {
      node.image(img);
      contentLayer.batchDraw();
    };
    img.src = resolved;
  });
}

/** Kembalikan isi kanvas dari JSON (tanpa menyentuh layer bg/transformer) */
function restoreContent(json) {
  if (!contentLayer) return;
  if (transformer) transformer.nodes([]);
  contentLayer.destroyChildren();
  if (json) {
    const restored = Konva.Node.create(json);
    // Konva modern: getChildren() sudah Array (Collection extends Array) — pakai Array.from
    Array.from(restored.getChildren()).forEach((child) => contentLayer.add(child));
    restored.destroy();
  }
  // elemen latar hasil impor PPTX tetap terkunci setelah restore dari JSON
  contentLayer.find('.ep-locked').forEach((node) => {
    node.listening(false);
    node.draggable(false);
  });
  hydrateImages();
  contentLayer.batchDraw();
}

function pushHistory() {
  history = history.slice(0, historyIndex + 1);
  history.push(serializeContent());
  if (history.length > 50) history.shift();
  historyIndex = history.length - 1;
}

/** Snapshot kanvas tanpa transformer (untuk thumbnail/export/preview) */
function captureDataUrl(pixelRatio) {
  if (!stage) return null;
  const selected = transformer ? transformer.nodes() : [];
  if (transformer) transformer.nodes([]);
  const url = stage.toDataURL({ pixelRatio });
  if (transformer) transformer.nodes(selected);
  return url;
}

/** Terapkan rotasi OOXML (sekitar pusat shape) ke node Konva */
function applyRotation(node, element) {
  if (!element.rotation) return;
  const w = element.w ?? 0;
  const h = element.h ?? 0;
  node.offsetX(w / 2);
  node.offsetY(h / 2);
  node.x((element.x ?? 0) + w / 2);
  node.y((element.y ?? 0) + h / 2);
  node.rotation(element.rotation);
}

/* ---------- pengukuran teks (module scope, non-reaktif) ---------- */
let measureNode = null;

function segmentWidth(text, style) {
  if (!measureNode) measureNode = new Konva.Text({ text: '' });
  measureNode.setAttrs({
    text: String(text ?? ''),
    fontSize: style.fontSize ?? 18,
    fontFamily: style.fontFamily ?? 'Montserrat',
    fontStyle: style.fontStyle ?? 'normal',
    letterSpacing: style.letterSpacing ?? 0,
    wrap: 'none',
  });
  return measureNode.width();
}

function runStyle(run) {
  return {
    fontSize: run.fontSize ?? 18,
    fontFamily: run.fontFamily ?? 'Montserrat',
    fontStyle:
      run.bold && run.italic ? 'bold italic' : run.bold ? 'bold' : run.italic ? 'italic' : 'normal',
    letterSpacing: run.letterSpacing ?? 0,
  };
}

function runDecoration(run) {
  const parts = [];
  if (run.underline) parts.push('underline');
  if (run.strike) parts.push('line-through');
  return parts.join(' ') || 'normal';
}

/**
 * Pecah 1 paragraf multi-run menjadi baris — wrap LINTAS run dengan pengukuran
 * nyata: kata tidak terbelah kecuali melebihi lebar kotak, menghormati <a:br/>.
 * Tinggi paragraf = jumlah baris terukur × lineHeight (sumber perbaikan "text menumpuk").
 */
function layoutParagraphLines(paragraph) {
  const runs = (paragraph.runs ?? []).filter((run) => run.br || (run.text ?? '').length);
  const fallback = {
    text: paragraph.text ?? '',
    fontSize: paragraph.fontSize,
    fontFamily: paragraph.fontFamily,
    fill: paragraph.fill,
    bold: paragraph.bold,
    italic: paragraph.italic,
    underline: paragraph.underline,
    strike: paragraph.strike,
    letterSpacing: paragraph.letterSpacing ?? 0,
  };
  const segments = runs.length ? runs : [fallback];
  const widthPx = Math.max(20, paragraph.widthPx ?? 200);

  // token: kata + spasi, plus penanda baris paksa (<a:br/>)
  const tokens = [];
  segments.forEach((run) => {
    if (run.br) {
      tokens.push({ br: true });
      return;
    }
    String(run.text ?? '')
      .split(/(\s+)/)
      .forEach((piece) => {
        if (piece) tokens.push({ text: piece, run });
      });
  });

  const lines = [];
  let line = [];
  let lineWidth = 0;
  const flush = () => {
    while (line.length && /^\s+$/.test(line[line.length - 1].text)) line.pop();
    if (line.length) lines.push({ tokens: line });
    line = [];
    lineWidth = 0;
  };

  tokens.forEach((token, index) => {
    if (token.br) {
      flush();
      if (tokens[index - 1]?.br) lines.push({ tokens: [] }); // <a:br/> ganda → baris kosong
      return;
    }

    const style = runStyle(token.run);
    const isSpace = /^\s+$/.test(token.text);
    const width = segmentWidth(token.text, style);

    if (line.length && !isSpace && lineWidth + width > widthPx) flush();

    if (!line.length && !isSpace && width > widthPx) {
      // kata lebih lebar dari kotak → potong per karakter
      let rest = token.text;
      while (rest.length) {
        let fit = 1;
        while (fit < rest.length && segmentWidth(rest.slice(0, fit + 1), style) <= widthPx) fit += 1;
        lines.push({ tokens: [{ ...token, text: rest.slice(0, fit) }] });
        rest = rest.slice(fit);
      }
      return;
    }

    line.push(token);
    lineWidth += width;
  });
  flush();
  if (!lines.length) lines.push({ tokens: [] });

  // gabungkan token berurutan bergaya sama jadi 1 segmen Konva.Text
  const factor = paragraph.lineHeightFactor ?? 1.2;
  const fixedLineHeight = paragraph.lineHeightPx ?? null;
  const baseFont = paragraph.fontSize ?? 18;

  const rendered = lines.map((entry) => {
    const styled = entry.tokens.map((token) => ({ ...token, style: runStyle(token.run) }));
    const maxFont = styled.length ? Math.max(...styled.map((t) => t.style.fontSize)) : baseFont;
    const lineHeight = fixedLineHeight ?? maxFont * factor;

    const merged = [];
    styled.forEach((token) => {
      const key = `${token.style.fontSize}|${token.style.fontFamily}|${token.style.fontStyle}|${token.style.letterSpacing}|${token.run.fill}|${token.run.underline}|${token.run.strike}`;
      const last = merged[merged.length - 1];
      if (last && last.key === key) last.text += token.text;
      else merged.push({ key, text: token.text, run: token.run, style: token.style });
    });

    return {
      segments: merged,
      lineHeight,
      width: merged.reduce((sum, seg) => sum + segmentWidth(seg.text, seg.style), 0),
    };
  });

  return {
    lines: rendered,
    height: rendered.reduce((sum, l) => sum + l.lineHeight, 0),
  };
}

/**
 * Susun grup Konva berisi teks: 1 sub-grup per paragraf (name 'ep-paragraph'),
 * posisi vertikal dihitung dari tinggi TERUKUR sehingga paragraf tidak menumpuk,
 * dan anchor t/ctr/b mengikuti total tinggi nyata.
 */
function buildTextBlockGroup(element) {
  const group = new Konva.Group({
    x: element.x,
    y: element.y,
    draggable: true,
  });

  const anchor = element.anchor ?? 't';
  const insets = element.insets ?? { insetL: 0, insetR: 0, insetT: 0, insetB: 0 };
  const boxH = element.h ?? 0;

  const flows = (element.paragraphs ?? []).map((paragraph) => ({
    paragraph,
    flow: layoutParagraphLines(paragraph),
  }));

  const totalH = flows.reduce(
    (sum, { paragraph, flow }) => sum + (paragraph.spcBef ?? 0) + flow.height + (paragraph.spcAft ?? 0),
    0
  );
  const free = boxH - (insets.insetT ?? 0) - (insets.insetB ?? 0) - totalH;
  let cursorY = insets.insetT ?? 0;
  if (anchor === 'ctr') cursorY += Math.max(0, free / 2);
  else if (anchor === 'b') cursorY += Math.max(0, free);

  flows.forEach(({ paragraph, flow }) => {
    cursorY += paragraph.spcBef ?? 0;
    const originX = (paragraph.x ?? element.x) - element.x;
    const widthPx = paragraph.widthPx ?? 200;

    const paraGroup = new Konva.Group({
      x: 0,
      y: cursorY,
      name: 'ep-paragraph',
      plainText: paragraph.text ?? '', // teks utuh untuk editor textarea
      widthPx,
      align: paragraph.align ?? 'left',
    });

    let lineY = 0;
    flow.lines.forEach((line, lineIndex) => {
      // hanging indent: baris pertama digeser (indent negatif → bullet menjorok)
      const dx = lineIndex === 0 ? paragraph.indent ?? 0 : 0;
      const align = paragraph.align ?? 'left';
      const shift =
        align === 'center'
          ? Math.max(0, (widthPx - line.width) / 2)
          : align === 'right'
          ? Math.max(0, widthPx - line.width)
          : 0;

      let x = originX + dx + shift;
      line.segments.forEach((seg) => {
        const style = seg.style;
        paraGroup.add(
          new Konva.Text({
            x,
            y: lineY + Math.max(0, (line.lineHeight - style.fontSize) / 2),
            text: seg.text,
            fontSize: style.fontSize,
            fontFamily: style.fontFamily,
            fill: seg.run.fill ?? '#0f172a',
            fontStyle: style.fontStyle,
            textDecoration: runDecoration(seg.run),
            letterSpacing: style.letterSpacing,
            wrap: 'none',
          })
        );
        x += segmentWidth(seg.text, seg.style);
      });
      lineY += line.lineHeight;
    });

    group.add(paraGroup);
    cursorY += flow.height + (paragraph.spcAft ?? 0);
  });

  return group;
}

/** Deskriptor hasil parser PPTX → node Konva (diexport untuk smoke test render) */
export function nodeFromDescriptor(element) {
  let node = null;

  switch (element.kind) {
    case 'textblock':
      node = buildTextBlockGroup(element);
      break;
    case 'table': {
      // Konva tidak punya node tabel bawaan → grid sel dibangun dari Rect + teks
      const group = new Konva.Group({
        x: element.x,
        y: element.y,
        draggable: true,
      });

      (element.cells ?? []).forEach((cell) => {
        const localX = cell.x - element.x;
        const localY = cell.y - element.y;

        group.add(
          new Konva.Rect({
            x: localX,
            y: localY,
            width: cell.w,
            height: cell.h,
            fill: cell.fill ?? 'transparent',
            stroke: cell.stroke ?? 'transparent',
            strokeWidth: cell.strokeWidth ?? 0,
            dash: cell.dash ?? undefined,
          })
        );

        // border per sisi bila keempat sisi tidak seragam
        if (cell.edges) {
          const addEdge = (points, edge) => {
            if (!edge?.stroke) return;
            group.add(
              new Konva.Line({
                points,
                stroke: edge.stroke,
                strokeWidth: edge.strokeWidth ?? 1,
                dash: edge.dash ?? undefined,
              })
            );
          };
          addEdge([localX, localY, localX + cell.w, localY], cell.edges.t);
          addEdge([localX, localY + cell.h, localX + cell.w, localY + cell.h], cell.edges.b);
          addEdge([localX, localY, localX, localY + cell.h], cell.edges.l);
          addEdge([localX + cell.w, localY, localX + cell.w, localY + cell.h], cell.edges.r);
        }

        if ((cell.paragraphs ?? []).some((p) => p.text?.trim())) {
          // teks sel: koordinat absolut dikonversi ke lokal grup tabel
          group.add(
            buildTextBlockGroup({
              x: localX,
              y: localY,
              w: cell.w,
              h: cell.h,
              anchor: cell.anchor,
              insets: cell.insets,
              paragraphs: cell.paragraphs.map((p) => ({
                ...p,
                x: p.x - element.x,
                y: p.y - element.y,
              })),
            })
          );
        }
      });

      node = group;
      break;
    }
    case 'text':
      node = new Konva.Text({
        x: element.x,
        y: element.y,
        width: element.w,
        wrap: 'word',
        text: element.text,
        fontSize: element.fontSize,
        fontFamily: element.fontFamily ?? 'Montserrat',
        fill: element.fill ?? '#0f172a',
        fontStyle:
          element.bold && element.italic ? 'bold italic' : element.bold ? 'bold' : element.italic ? 'italic' : 'normal',
        textDecoration: element.underline ? 'underline' : 'normal',
        align: element.align ?? 'left',
        draggable: true,
      });
      break;
    case 'rect':
      node = new Konva.Rect({
        x: element.x,
        y: element.y,
        width: element.w,
        height: element.h,
        fill: element.fill ?? 'transparent',
        stroke: element.stroke ?? 'transparent',
        strokeWidth: element.strokeWidth ?? 0,
        dash: element.dash ?? undefined,
        cornerRadius: element.radius ?? 0,
        draggable: true,
      });
      break;
    case 'ellipse':
      node = new Konva.Ellipse({
        x: element.x + element.w / 2,
        y: element.y + element.h / 2,
        radiusX: element.w / 2,
        radiusY: element.h / 2,
        fill: element.fill ?? 'transparent',
        stroke: element.stroke ?? 'transparent',
        strokeWidth: element.strokeWidth ?? 0,
        dash: element.dash ?? undefined,
        draggable: true,
      });
      break;
    case 'image':
      node = new Konva.Image({
        x: element.x,
        y: element.y,
        width: element.w,
        height: element.h,
        src: element.src, // referensi media:// — bukan base64
        draggable: true,
      });
      break;
    case 'line':
      node = new Konva.Line({
        points: element.points,
        stroke: element.stroke ?? '#0f172a',
        strokeWidth: element.strokeWidth ?? 2,
        dash: element.dash ?? undefined,
        lineCap: 'round',
        draggable: true,
      });
      break;
    case 'arrow':
      node = new Konva.Arrow({
        points: element.points,
        stroke: element.stroke ?? '#0f172a',
        fill: element.stroke ?? '#0f172a',
        strokeWidth: element.strokeWidth ?? 2,
        dash: element.dash ?? undefined,
        pointerLength: Math.max(10, (element.strokeWidth ?? 2) * 3),
        pointerWidth: Math.max(10, (element.strokeWidth ?? 2) * 3),
        pointerAtBeginning: Boolean(element.headArrow),
        pointerAtEnd: element.tailArrow !== false,
        lineCap: 'round',
        draggable: true,
      });
      break;
    default:
      node = null;
  }

  if (node) applyRotation(node, element);
  if (node && element.fromLayout) {
    // elemen layout/master = latar slide — tidak bisa dipilih/digerakkan
    node.name('ep-locked');
    node.draggable(false);
    node.listening(false);
  }
  return node;
}

/** Susun deskriptor → JSON kanvas (lewat layer sementara) */
export function serializeDescriptors(elements) {
  const temp = new Konva.Layer();
  elements.forEach((element) => {
    const node = nodeFromDescriptor(element);
    if (node) temp.add(node);
  });
  const json = temp.toJSON();
  temp.destroy();
  return json;
}

/** Perkecil data URL gambar agar localStorage aman */
function compressDataUrl(dataUrl, maxSide = 1280, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/* ============================================================
 * Komponen Alpine
 * ========================================================== */
export default function epCanvasEditor() {
  return {
    /* --- state reaktif (metadata & UI saja) --- */
    planId: 1,
    planTitle: 'Editorial Plan',
    clientName: '',
    slides: [],
    activeSlideId: null,
    ratio: '16:9',
    inspectorOpen: true,
    title: '',
    isTask: false,
    targetDivisionId: null,
    assignedPicUserId: null,
    dueDate: '',
    revisions: [],
    revisionNote: '',
    canUndo: false,
    canRedo: false,
    toast: '',
    dragIndex: null,

    /* --- seleksi & properti objek --- */
    selectionType: null, // 'text' | 'shape' | 'image' | 'line'
    selectedCount: 0,
    textProps: {
      fontFamily: 'Montserrat',
      fontSize: 36,
      bold: false,
      italic: false,
      underline: false,
      align: 'left',
      fill: '#0f172a',
    },
    shapeProps: {
      fill: '#4f46e5',
      stroke: '#0f172a',
      strokeWidth: 0,
      opacity: 1,
      cornerRadius: 12,
    },
    fontsList: ['Montserrat', 'Arial', 'Georgia', 'Courier New', 'Times New Roman', 'Verdana'],

    /* --- UX fluid: zoom, snap, drag-drop, hint --- */
    zoomFactor: 1,
    zoomPercent: 100,
    snapEnabled: true,
    fileDragOver: false,
    canvasEmpty: true,
    importing: false,
    notesOpen: false,
    slideNotes: '',
    present: { open: false, image: '' },
    imageDialog: { open: false, url: '/images/wallpaper-light.png' },
    sampleImages: [
      { label: 'Sampel Terang', url: '/images/wallpaper-light.png' },
      { label: 'Sampel Gelap', url: '/images/wallpaper-dark.png' },
    ],
    usersList: [],
    divisionsList: [],

    /* ========================================================
     * Lifecycle
     * ====================================================== */
    init() {
      this.planId = Number(this.$root.dataset.planId || 1);

      const plan = editorialPlans.find((item) => item.id === this.planId);
      const client = plan ? clients.find((item) => item.id === plan.client_id) : null;
      this.planTitle = plan?.title ?? `EP #${this.planId}`;
      this.clientName = client?.name ?? '';
      this.usersList = users;
      this.divisionsList = divisions;

      this.loadSlides();
      this.loadRevisions();

      this.$nextTick(() => {
        this.initStage();

        // Deep-link: /ep/{planId}/slides?slide={slideId}
        const requested = Number(new URLSearchParams(window.location.search).get('slide'));
        const target =
          this.slides.find((slide) => slide.id === requested) ?? this.slides[0] ?? null;
        if (target) this.selectSlide(target.id);

        this._onResize = () => this.fitStage();
        window.addEventListener('resize', this._onResize);

        this._onKeydown = (event) => this.handleKeydown(event);
        window.addEventListener('keydown', this._onKeydown);

        // Zoom dengan Ctrl + scroll mouse (fluid, ala Google Slides)
        const wrap = this.$refs.stageWrap;
        if (wrap) {
          this._onWheel = (event) => {
            if (!event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            this.setZoom(this.zoomFactor + (event.deltaY > 0 ? -0.1 : 0.1));
          };
          wrap.addEventListener('wheel', this._onWheel, { passive: false });
        }
      });
    },

    destroy() {
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('keydown', this._onKeydown);
      if (this.$refs.stageWrap && this._onWheel) {
        this.$refs.stageWrap.removeEventListener('wheel', this._onWheel);
      }
      if (stage) stage.destroy();
      stage = null;
      bgLayer = null;
      contentLayer = null;
      transformerLayer = null;
      transformer = null;
      bgRect = null;
      history = [];
      historyIndex = -1;
    },

    /* ========================================================
     * Data slides & revisions (localStorage + mock ERD v1)
     * ====================================================== */
    loadSlides() {
      const store = readJSON(slidesKey(this.planId), null);
      if (store?.slides?.length) {
        this.slides = store.slides;
        this.ratio = store.ratio ?? '16:9';
        this._store = store;
      } else {
        this.slides = epSlides
          .filter((slide) => slide.editorial_plan_id === this.planId)
          .map((slide) => ({ ...slide }));
        this._store = {
          slides: this.slides,
          canvases: {},
          thumbs: {},
          notes: {},
          media: {},
          ratio: this.ratio,
        };
      }
      this._store.media = this._store.media ?? {};
      this._store.bgs = this._store.bgs ?? {};
      MEDIA = this._store.media;
    },

    loadRevisions() {
      const stored = readJSON(revisionsKey(this.planId), null);
      if (stored) {
        this._revisions = stored;
        return;
      }

      // Seed riwayat dari mock ep_slide_revisions (konva_json kosong = riwayat saja)
      this._revisions = {};
      epSlideRevisions
        .filter((revision) => revision.ep_slide_id)
        .forEach((revision) => {
          const list = this._revisions[revision.ep_slide_id] ?? [];
          list.push({
            ...revision,
            created_by_name: users.find((user) => user.id === revision.created_by)?.name ?? 'Staf',
            restorable: false,
          });
          this._revisions[revision.ep_slide_id] = list;
        });
    },

    refreshRevisions() {
      const list = (this._revisions?.[this.activeSlideId] ?? []).map((revision) => ({
        ...revision,
        created_by_name:
          revision.created_by_name ??
          users.find((user) => user.id === revision.created_by)?.name ??
          'Staf',
      }));
      this.revisions = [...list].reverse();
    },

    persistSlides() {
      this._store = { ...this._store, slides: this.slides, ratio: this.ratio };
      writeJSON(slidesKey(this.planId), this._store);
    },

    /** Simpan kanvas aktif + thumbnail ringan (tanpa mengganggu filmstrip) */
    persistCanvas() {
      if (!stage || !this.activeSlideId) return;
      this._store.canvases = this._store.canvases ?? {};
      this._store.thumbs = this._store.thumbs ?? {};
      this._store.canvases[this.activeSlideId] = serializeContent();
      this._store.thumbs[this.activeSlideId] = this.makeThumb();

      const slide = this.slides.find((item) => item.id === this.activeSlideId);
      if (slide) slide.thumbnail_url = this._store.thumbs[this.activeSlideId];
      this.persistSlides();
      this.canvasEmpty = contentLayer.getChildren().length === 0;
    },

    /** Thumbnail ringan — pixelRatio 0.25 (KONVA_EDITOR_SPEC §2) */
    makeThumb() {
      return captureDataUrl(0.25);
    },

    /* ========================================================
     * Stage Konva
     * ====================================================== */
    initStage() {
      const wrap = this.$refs.stageWrap;
      if (!wrap) return;

      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      stage = new Konva.Stage({
        container: 'ep-konva-stage',
        width: dims.w,
        height: dims.h,
      });

      bgLayer = new Konva.Layer();
      contentLayer = new Konva.Layer();
      transformerLayer = new Konva.Layer();

      bgRect = new Konva.Rect({
        name: 'slide-background',
        x: 0,
        y: 0,
        width: dims.w,
        height: dims.h,
        fill: '#ffffff',
      });
      bgLayer.add(bgRect);

      transformer = new Konva.Transformer({
        rotateEnabled: true,
        keepRatio: false,
        anchorSize: 9,
        anchorCornerRadius: 4,
        boundBoxFunc: (oldBox, newBox) =>
          newBox.width < 8 || newBox.height < 8 ? oldBox : newBox,
      });
      transformerLayer.add(transformer);

      stage.add(bgLayer);
      stage.add(contentLayer);
      stage.add(transformerLayer);

      // Delegasi event — tetap hidup walau isi layer diganti (restore/undo)
      contentLayer.on('click tap', (event) => {
        this.selectNode(event.target, Boolean(event.evt?.ctrlKey || event.evt?.metaKey));
      });
      contentLayer.on('dblclick dbltap', (event) => {
        const target = event.target;
        if (target.getClassName() !== 'Text') return;
        const paragraph = target.findAncestor('.ep-paragraph');
        if (paragraph) this.editParagraphText(paragraph);
        else this.editTextNode(target);
      });
      contentLayer.on('dragend transformend', () => {
        this.commit();
      });
      // Snap ke grid halus saat menyeret — terasa presisi tapi tidak kaku
      contentLayer.on('dragmove', (event) => {
        if (!this.snapEnabled) return;
        const node = event.target;
        node.x(Math.round(node.x() / SNAP_GRID) * SNAP_GRID);
        node.y(Math.round(node.y() / SNAP_GRID) * SNAP_GRID);
      });
      contentLayer.on('mouseenter', () => {
        if (stage) stage.container().style.cursor = 'move';
      });
      contentLayer.on('mouseleave', () => {
        if (stage) stage.container().style.cursor = 'default';
      });
      stage.on('click tap', (event) => {
        if (event.target === stage || event.target === bgRect) this.deselect();
      });

      this.fitStage();
      pushHistory();
      this.syncHistoryFlags();
    },

    fitStage() {
      const wrap = this.$refs.stageWrap;
      if (!wrap || !stage) return;
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const availableW = Math.max(wrap.clientWidth - 48, 200);
      const availableH = Math.max(wrap.clientHeight - 48, 200);
      const fitScale = Math.min(availableW / dims.w, availableH / dims.h);
      const scale = fitScale * this.zoomFactor;

      stage.width(dims.w * scale);
      stage.height(dims.h * scale);
      stage.scale({ x: scale, y: scale });
      bgRect.size({ width: dims.w, height: dims.h });
      this.zoomPercent = Math.round(scale * 100);
      stage.batchDraw();
    },

    renderSlide(json) {
      restoreContent(json ?? null);
      this.deselect();
      this.canvasEmpty = contentLayer.getChildren().length === 0;
    },

    /* ========================================================
     * Zoom (ala Google Slides — kontrol di pojok kanvas)
     * ====================================================== */
    setZoom(factor) {
      this.zoomFactor = Math.min(3, Math.max(0.25, Number(factor.toFixed(2))));
      this.fitStage();
    },
    zoomIn() {
      this.setZoom(this.zoomFactor + 0.1);
    },
    zoomOut() {
      this.setZoom(this.zoomFactor - 0.1);
    },
    zoomReset() {
      this.setZoom(1);
    },

    /* ========================================================
     * Navigasi slide (filmstrip)
     * ====================================================== */
    selectSlide(id) {
      if (this.activeSlideId === id) return;
      if (this.activeSlideId) this.persistCanvas();

      this.activeSlideId = id;
      const slide = this.slides.find((item) => item.id === id) ?? null;

      this.title = slide?.title ?? '';
      this.isTask = Boolean(slide?.is_task);
      this.targetDivisionId = slide?.target_division_id ?? null;
      this.assignedPicUserId = slide?.assigned_pic_user_id ?? null;
      this.dueDate = slide?.due_date ?? '';
      this.slideNotes = this._store.notes?.[id] ?? '';

      // warna latar slide (hasil impor PPTX / default putih)
      if (bgRect) bgRect.fill(this._store.bgs?.[id] ?? '#ffffff');

      // Konva JSON hanya diambil saat slide dibuka (bukan untuk render filmstrip)
      this.renderSlide(this._store.canvases?.[id] ?? null);
      history = [];
      historyIndex = -1;
      pushHistory();
      this.syncHistoryFlags();
      this.refreshRevisions();

      // gulir filmstrip ke slide aktif (UX lebih mulus)
      this.$nextTick(() => {
        const active = document.querySelector('[data-slide-id="slide-' + id + '"]');
        active?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    },

    addSlide() {
      if (this.activeSlideId) this.persistCanvas();
      const nextOrder = this.slides.length
        ? Math.max(...this.slides.map((slide) => slide.slide_order)) + 1
        : 1;
      const slide = {
        id: Date.now(),
        editorial_plan_id: this.planId,
        slide_order: nextOrder,
        title: `Slide Baru ${nextOrder}`,
        is_task: false,
        target_division_id: null,
        assigned_pic_user_id: null,
        due_date: null,
        thumbnail_url: null,
        active_revision_id: null,
      };
      this.slides.push(slide);
      this.persistSlides();
      this.selectSlide(slide.id);
      this.showToast('Slide baru ditambahkan');
    },

    duplicateSlide() {
      const source = this.slides.find((item) => item.id === this.activeSlideId);
      if (!source) return;
      this.persistCanvas();
      const copy = {
        ...source,
        id: Date.now(),
        slide_order: Math.max(...this.slides.map((slide) => slide.slide_order)) + 1,
        title: `${source.title} (salinan)`,
      };
      this.slides.push(copy);
      this._store.canvases[copy.id] = this._store.canvases[source.id] ?? null;
      this.persistSlides();
      this.selectSlide(copy.id);
      this.showToast('Slide diduplikat');
    },

    deleteSlide() {
      if (this.slides.length <= 1) {
        this.showToast('Minimal harus ada 1 slide');
        return;
      }
      const index = this.slides.findIndex((item) => item.id === this.activeSlideId);
      if (index < 0) return;
      const removed = this.slides.splice(index, 1)[0];
      delete this._store.canvases?.[removed.id];
      delete this._store.thumbs?.[removed.id];
      delete this._store.notes?.[removed.id];
      delete this._revisions[removed.id];
      writeJSON(revisionsKey(this.planId), this._revisions);

      const next = this.slides[Math.min(index, this.slides.length - 1)];
      this.activeSlideId = null;
      this.persistSlides();
      this.selectSlide(next.id);
      this.showToast('Slide dihapus');
    },

    /* Drag-reorder filmstrip (HTML5 drag & drop sederhana) */
    dragStart(index) {
      this.dragIndex = index;
    },
    dragOver(index) {
      if (this.dragIndex === null || this.dragIndex === index) return;
      const moved = this.slides.splice(this.dragIndex, 1)[0];
      this.slides.splice(index, 0, moved);
      this.dragIndex = index;
    },
    drop() {
      this.dragIndex = null;
      this.slides.forEach((slide, index) => {
        slide.slide_order = index + 1;
      });
      this.persistSlides();
    },

    /* ========================================================
     * Seleksi objek
     * ====================================================== */
    selectNode(node, additive = false) {
      if (!node || node === contentLayer || !node.getParent) {
        this.deselect();
        return;
      }

      if (additive) {
        const current = transformer.nodes();
        const exists = current.some((item) => item === node);
        transformer.nodes(exists ? current.filter((item) => item !== node) : [...current, node]);
      } else {
        transformer.nodes([node]);
      }

      transformerLayer.batchDraw();
      this.syncSelectionProps();
    },

    selectAll() {
      const nodes = Array.from(contentLayer.getChildren()).filter(
        (node) => node.name() !== 'ep-locked'
      );
      transformer.nodes(nodes);
      transformerLayer.batchDraw();
      this.syncSelectionProps();
      this.showToast(`${nodes.length} objek dipilih`);
    },

    deselect() {
      if (!transformer) return;
      transformer.nodes([]);
      transformerLayer.batchDraw();
      this.selectedCount = 0;
      this.selectionType = null;
    },

    selectedNode() {
      return transformer && transformer.nodes().length ? transformer.nodes()[0] : null;
    },

    /** Baca properti node terpilih ke state UI (toolbar kontekstual) */
    syncSelectionProps() {
      const nodes = transformer ? transformer.nodes() : [];
      this.selectedCount = nodes.length;
      if (!nodes.length) {
        this.selectionType = null;
        return;
      }

      const node = nodes[nodes.length - 1];
      const cls = node.getClassName();

      if (cls === 'Text') {
        this.selectionType = 'text';
        const style = node.fontStyle() ?? 'normal';
        this.textProps = {
          fontFamily: node.fontFamily() ?? 'Montserrat',
          fontSize: node.fontSize() ?? 36,
          bold: style.includes('bold'),
          italic: style.includes('italic'),
          underline: node.textDecoration() === 'underline',
          align: node.align() ?? 'left',
          fill: node.fill() ?? '#0f172a',
        };
      } else if (cls === 'Line' || cls === 'Arrow') {
        this.selectionType = 'line';
        this.shapeProps = {
          fill: node.stroke() ?? '#4f46e5',
          stroke: node.stroke() ?? '#4f46e5',
          strokeWidth: node.strokeWidth() ?? 4,
          opacity: node.opacity() ?? 1,
          cornerRadius: 0,
        };
      } else {
        this.selectionType = cls === 'Image' ? 'image' : 'shape';
        this.shapeProps = {
          fill: node.fill() ?? '#4f46e5',
          stroke: node.stroke() && node.strokeWidth() ? node.stroke() : '#0f172a',
          strokeWidth: node.strokeWidth() ?? 0,
          opacity: node.opacity() ?? 1,
          cornerRadius: typeof node.cornerRadius === 'function' ? node.cornerRadius() : 0,
        };
      }
    },

    /* ========================================================
     * Properti objek (toolbar kontekstual ala Google Slides)
     * ====================================================== */
    applyTextProp(key, value) {
      const nodes = (transformer?.nodes() ?? []).filter((node) => node.getClassName() === 'Text');
      if (!nodes.length) return;
      nodes.forEach((node) => node[key](value));
      contentLayer.batchDraw();
      this.syncSelectionProps();
      this.commit();
    },

    toggleTextStyle(kind) {
      if (kind === 'underline') {
        const next = !this.textProps.underline;
        this.textProps.underline = next;
        this.applyTextProp('textDecoration', next ? 'underline' : 'normal');
        return;
      }
      const bold = kind === 'bold' ? !this.textProps.bold : this.textProps.bold;
      const italic = kind === 'italic' ? !this.textProps.italic : this.textProps.italic;
      this.textProps.bold = bold;
      this.textProps.italic = italic;
      const style = bold && italic ? 'bold italic' : bold ? 'bold' : italic ? 'italic' : 'normal';
      this.applyTextProp('fontStyle', style);
    },

    applyShapeProp(key, value, commit = true) {
      const nodes = (transformer?.nodes() ?? []).filter((node) => node.getClassName() !== 'Text');
      if (!nodes.length) return;
      nodes.forEach((node) => {
        if (key === 'fill' && (node.getClassName() === 'Line' || node.getClassName() === 'Arrow')) {
          node.stroke(value);
          node.fill(value);
          return;
        }
        if (key === 'cornerRadius' && typeof node.cornerRadius !== 'function') return;
        node[key](value);
      });
      contentLayer.batchDraw();
      if (commit) {
        this.syncSelectionProps();
        this.commit();
      }
    },

    /* ========================================================
     * Clipboard, susunan layer & objek
     * ====================================================== */
    copySelected() {
      const nodes = transformer?.nodes() ?? [];
      if (!nodes.length) return;
      clipboard = nodes.map((node) => node.toJSON());
      this.showToast(`${nodes.length} objek disalin`);
    },

    cutSelected() {
      if (!this.selectedCount) return;
      this.copySelected();
      this.deleteSelected();
    },

    pasteClipboard() {
      if (!clipboard?.length) return;
      const clones = clipboard.map((json) => {
        const node = Konva.Node.create(json);
        node.x(node.x() + 24);
        node.y(node.y() + 24);
        contentLayer.add(node);
        return node;
      });
      hydrateImages();
      transformer.nodes(clones);
      transformerLayer.batchDraw();
      this.syncSelectionProps();
      this.commit();
    },

    arrange(action) {
      const node = this.selectedNode();
      if (!node) return;
      if (action === 'front') node.moveToTop();
      if (action === 'back') node.moveToBottom();
      if (action === 'forward') node.moveUp();
      if (action === 'backward') node.moveDown();
      contentLayer.batchDraw();
      this.commit();
    },

    duplicateSelected() {
      const nodes = transformer?.nodes() ?? [];
      if (!nodes.length) return;
      const clones = nodes.map((node) => {
        const clone = node.clone({ x: node.x() + 24, y: node.y() + 24 });
        contentLayer.add(clone);
        return clone;
      });
      hydrateImages();
      transformer.nodes(clones);
      contentLayer.batchDraw();
      this.syncSelectionProps();
      this.commit();
      this.showToast('Objek diduplikat');
    },

    nudgeSelected(dx, dy) {
      const nodes = transformer?.nodes() ?? [];
      if (!nodes.length) return;
      nodes.forEach((node) => {
        node.x(node.x() + dx);
        node.y(node.y() + dy);
      });
      contentLayer.batchDraw();
      this.commit();
    },

    /* ========================================================
     * Alat kanvas
     * ====================================================== */
    addTextNode() {
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const node = new Konva.Text({
        x: dims.w * 0.12,
        y: dims.h * 0.4,
        text: 'Teks baru',
        width: dims.w * 0.5,
        wrap: 'word',
        fontSize: 36,
        fontFamily: 'Montserrat',
        fill: '#0f172a',
        draggable: true,
        padding: 4,
      });
      contentLayer.add(node);
      this.selectNode(node);
      this.commit();
      // Langsung mode edit seperti Google Slides
      window.setTimeout(() => this.editTextNode(node), 30);
    },

    addRectNode() {
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const node = new Konva.Rect({
        x: dims.w * 0.2,
        y: dims.h * 0.25,
        width: dims.w * 0.3,
        height: dims.h * 0.22,
        fill: '#4f46e5',
        cornerRadius: 12,
        draggable: true,
      });
      contentLayer.add(node);
      this.selectNode(node);
      this.commit();
    },

    addCircleNode() {
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const node = new Konva.Circle({
        x: dims.w * 0.5,
        y: dims.h * 0.5,
        radius: Math.min(dims.w, dims.h) * 0.12,
        fill: '#4f46e5',
        draggable: true,
      });
      contentLayer.add(node);
      this.selectNode(node);
      this.commit();
    },

    addLineNode() {
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const node = new Konva.Line({
        points: [dims.w * 0.2, dims.h * 0.55, dims.w * 0.65, dims.h * 0.55],
        stroke: '#0f172a',
        strokeWidth: 6,
        lineCap: 'round',
        draggable: true,
      });
      contentLayer.add(node);
      this.selectNode(node);
      this.commit();
    },

    addArrowNode() {
      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const node = new Konva.Arrow({
        points: [dims.w * 0.2, dims.h * 0.5, dims.w * 0.65, dims.h * 0.5],
        stroke: '#4f46e5',
        fill: '#4f46e5',
        strokeWidth: 6,
        pointerLength: 22,
        pointerWidth: 22,
        lineCap: 'round',
        draggable: true,
      });
      contentLayer.add(node);
      this.selectNode(node);
      this.commit();
    },

    openImageDialog() {
      this.imageDialog.open = true;
    },

    addImageNode() {
      const url = (this.imageDialog.url ?? '').trim();
      this.imageDialog.open = false;
      if (!url) return;

      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const img = new window.Image();
      img.onload = () => {
        const maxW = dims.w * 0.5;
        const scale = Math.min(1, maxW / (img.width || maxW));
        const node = new Konva.Image({
          image: img,
          src: resolveSrc(url) ? url : url, // URL / media:// — bukan base64 langsung
          x: dims.w * 0.2,
          y: dims.h * 0.2,
          width: (img.width || maxW) * scale,
          height: (img.height || maxW) * scale,
          draggable: true,
        });
        contentLayer.add(node);
        this.selectNode(node);
        this.commit();
      };
      img.onerror = () => this.showToast('Gambar gagal dimuat — cek URL');
      img.src = resolveSrc(url) ?? url;
    },

    /** Tambah gambar dari data URL (drag-drop file) → simpan di peta media */
    async addImageFromDataUrl(dataUrl) {
      const key = `media://drop-${Date.now()}`;
      const compressed = await compressDataUrl(dataUrl);
      this._store.media = this._store.media ?? {};
      this._store.media[key] = compressed;
      MEDIA = this._store.media;
      this.persistSlides();

      const dims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const img = new window.Image();
      img.onload = () => {
        const maxW = dims.w * 0.5;
        const scale = Math.min(1, maxW / (img.width || maxW));
        const node = new Konva.Image({
          image: img,
          src: key,
          x: dims.w * 0.25,
          y: dims.h * 0.25,
          width: (img.width || maxW) * scale,
          height: (img.height || maxW) * scale,
          draggable: true,
        });
        contentLayer.add(node);
        this.selectNode(node);
        this.commit();
        this.showToast('Gambar ditambahkan');
      };
      img.src = compressed;
    },

    deleteSelected() {
      const nodes = transformer?.nodes() ?? [];
      if (!nodes.length) return;
      nodes.forEach((node) => node.destroy());
      this.deselect();
      this.commit();
      this.showToast('Objek dihapus');
    },

    /* ========================================================
     * Drag-drop file ke kanvas: .pptx → import, gambar → objek
     * ====================================================== */
    handleFileDrop(event) {
      this.fileDragOver = false;
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (!files.length) return;

      const pptx = files.find((file) => file.name.toLowerCase().endsWith('.pptx'));
      if (pptx) {
        this.importPptxFile(pptx);
        return;
      }

      files
        .filter((file) => file.type.startsWith('image/'))
        .forEach((file) => {
          const reader = new FileReader();
          reader.onload = () => this.addImageFromDataUrl(String(reader.result));
          reader.readAsDataURL(file);
        });
    },

    triggerPptxPicker() {
      this.$refs.pptxInput?.click();
    },

    /* ========================================================
     * Import PPTX (fitur: file .pptx → slide Konva)
     * ====================================================== */
    async importPptxFile(file) {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.pptx')) {
        this.showToast('File harus berformat .pptx');
        return;
      }

      this.importing = true;
      this.showToast('Membaca file PPTX...');

      try {
        const result = await importPptx(file);

        if (!result.slides.length) {
          this.showToast('Tidak ada slide ditemukan di file');
          return;
        }

        // simpan media (base64 terpisah — konva_json tetap memakai referensi media://)
        this._store.media = { ...(this._store.media ?? {}), ...result.media };
        MEDIA = this._store.media;

        // sesuaikan rasio bila deck memakai rasio berbeda
        if (result.ratio && result.ratio !== this.ratio && RATIO_DEFS[result.ratio]) {
          this.ratio = result.ratio;
          this.fitStage();
        }

        if (this.activeSlideId) this.persistCanvas();
        const now = Date.now();
        let firstId = null;

        result.slides.forEach((slideData, index) => {
          const id = now + index;
          if (firstId === null) firstId = id;

          this.slides.push({
            id,
            editorial_plan_id: this.planId,
            slide_order: this.slides.length + 1,
            title: slideData.title,
            is_task: false,
            target_division_id: null,
            assigned_pic_user_id: null,
            due_date: null,
            thumbnail_url: null,
            active_revision_id: null,
          });

          this._store.canvases[id] = serializeDescriptors(slideData.elements);
          this._store.notes[id] = slideData.notes ?? '';
          this._store.bgs = this._store.bgs ?? {};
          this._store.bgs[id] = slideData.bg ?? '#ffffff';
        });

        this.persistSlides();
        this.activeSlideId = null;
        this.selectSlide(firstId);
        this.showToast(`${result.slides.length} slide PPTX berhasil diimpor`);
      } catch (error) {
        this.showToast(`Gagal mengimpor PPTX: ${error?.message ?? 'file tidak valid'}`);
      } finally {
        this.importing = false;
        if (this.$refs.pptxInput) this.$refs.pptxInput.value = '';
      }
    },

    /* ========================================================
     * Edit teks langsung di kanvas (textarea overlay)
     * ====================================================== */
    editTextNode(node) {
      const wrap = this.$refs.stageWrap;
      if (!wrap || !node) return;

      const scale = stage.scaleX();
      const position = node.getAbsolutePosition();
      const textarea = document.createElement('textarea');
      wrap.appendChild(textarea);

      textarea.value = node.text();
      textarea.className =
        'absolute z-20 rounded border-2 border-calm-indigo bg-white/95 p-1 text-slate-900 outline-none resize-none';
      textarea.style.left = `${position.x}px`;
      textarea.style.top = `${position.y}px`;
      textarea.style.width = `${Math.max(node.width() * scale, 160)}px`;
      textarea.style.height = `${Math.max(node.height() * scale + 12, 48)}px`;
      textarea.style.fontSize = `${node.fontSize() * scale}px`;
      textarea.style.fontFamily = node.fontFamily();
      textarea.style.fontWeight = (node.fontStyle() ?? '').includes('bold') ? '700' : '400';
      textarea.style.fontStyle = (node.fontStyle() ?? '').includes('italic') ? 'italic' : 'normal';
      textarea.style.textAlign = node.align() ?? 'left';
      textarea.style.lineHeight = `${node.lineHeight() * node.fontSize() * scale}px`;

      node.hide();
      transformer.hide();
      contentLayer.batchDraw();

      const finish = () => {
        const value = textarea.value.trim();
        node.text(value || ' ');
        node.show();
        transformer.show();
        textarea.remove();
        contentLayer.batchDraw();
        this.commit();
      };

      textarea.addEventListener('blur', finish);
      textarea.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) textarea.blur();
        if (event.key === 'Escape') {
          textarea.value = node.text();
          textarea.blur();
        }
        event.stopPropagation();
      });
      textarea.focus();
    },

    /**
     * Edit seluruh paragraf multi-run (klik-ganda pada segmen mana pun).
     * Saat disimpan, gaya per-run disederhanakan menjadi satu segmen bergaya run pertama.
     */
    editParagraphText(group) {
      const wrap = this.$refs.stageWrap;
      if (!wrap || !group) return;

      const scale = stage.scaleX();
      const first = group.getChildren().find((node) => node.getClassName() === 'Text') ?? null;
      const position = (first ?? group).getAbsolutePosition();
      const widthPx = group.getAttr('widthPx') ?? 200;
      const align = group.getAttr('align') ?? 'left';
      const plainText = group.getAttr('plainText') ?? '';

      const textarea = document.createElement('textarea');
      wrap.appendChild(textarea);
      textarea.value = plainText;
      textarea.className =
        'absolute z-20 rounded border-2 border-calm-indigo bg-white/95 p-1 text-slate-900 outline-none resize-none';
      textarea.style.left = `${position.x}px`;
      textarea.style.top = `${position.y}px`;
      textarea.style.width = `${Math.max(widthPx * scale, 160)}px`;
      textarea.style.height = `${Math.max(group.height() * scale + 12, 48)}px`;
      textarea.style.fontSize = `${(first?.fontSize() ?? 18) * scale}px`;
      textarea.style.fontFamily = first?.fontFamily() ?? 'Montserrat';
      textarea.style.fontWeight = (first?.fontStyle() ?? '').includes('bold') ? '700' : '400';
      textarea.style.fontStyle = (first?.fontStyle() ?? '').includes('italic') ? 'italic' : 'normal';
      textarea.style.textAlign = align;

      group.hide();
      transformer.hide();
      contentLayer.batchDraw();

      const finish = () => {
        const value = textarea.value;
        // gaya per-run disederhanakan → satu segmen bergaya run pertama
        const style = first
          ? {
              fontSize: first.fontSize(),
              fontFamily: first.fontFamily(),
              fill: first.fill(),
              fontStyle: first.fontStyle(),
              textDecoration: first.textDecoration(),
              letterSpacing: first.letterSpacing(),
            }
          : {
              fontSize: 18,
              fontFamily: 'Montserrat',
              fill: '#0f172a',
              fontStyle: 'normal',
              textDecoration: 'normal',
              letterSpacing: 0,
            };

        group.destroyChildren();
        group.add(
          new Konva.Text({
            x: 0,
            y: 0,
            text: value || ' ',
            width: widthPx,
            wrap: 'word',
            align,
            ...style,
          })
        );
        group.setAttr('plainText', value);
        group.show();
        transformer.show();
        textarea.remove();
        contentLayer.batchDraw();
        this.commit();
      };

      textarea.addEventListener('blur', finish);
      textarea.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) textarea.blur();
        if (event.key === 'Escape') {
          textarea.value = plainText;
          textarea.blur();
        }
        event.stopPropagation();
      });
      textarea.focus();
    },

    /* ========================================================
     * Undo / Redo, rasio, simpan revisi
     * ====================================================== */
    commit() {
      pushHistory();
      this.syncHistoryFlags();
      this.persistCanvas();
    },

    syncHistoryFlags() {
      this.canUndo = historyIndex > 0;
      this.canRedo = historyIndex >= 0 && historyIndex < history.length - 1;
    },

    undo() {
      if (historyIndex <= 0) return;
      historyIndex -= 1;
      restoreContent(history[historyIndex]);
      this.deselect();
      this.syncHistoryFlags();
      this.persistCanvas();
    },

    redo() {
      if (historyIndex >= history.length - 1) return;
      historyIndex += 1;
      restoreContent(history[historyIndex]);
      this.deselect();
      this.syncHistoryFlags();
      this.persistCanvas();
    },

    applyRatio(nextKey) {
      const oldDims = RATIO_DEFS[this.ratio] ?? RATIO_DEFS['16:9'];
      const nextDims = RATIO_DEFS[nextKey] ?? RATIO_DEFS['16:9'];
      const k = Math.min(nextDims.w / oldDims.w, nextDims.h / oldDims.h);

      contentLayer.getChildren().forEach((node) => {
        node.x(node.x() * k);
        node.y(node.y() * k);
        node.scaleX(node.scaleX() * k);
        node.scaleY(node.scaleY() * k);
      });

      this.ratio = nextKey;
      this.fitStage();
      this.commit();
    },

    saveRevision() {
      if (!stage || !this.activeSlideId) return;
      this.persistCanvas();

      const list = this._revisions[this.activeSlideId] ?? [];
      const versionNo = list.length
        ? Math.max(...list.map((revision) => revision.version_no)) + 1
        : 1;

      const entry = {
        id: Date.now(),
        ep_slide_id: this.activeSlideId,
        version_no: versionNo,
        konva_json: serializeContent(), // stage.toJSON() — aturan KONVA_EDITOR_SPEC §2
        thumbnail_url: this.makeThumb(),
        exported_url: null,
        note: this.revisionNote.trim() || 'Simpan dari Slides Editor',
        created_by_name: 'Anda',
        created_at: new Date().toLocaleString('id-ID'),
        restorable: true,
      };

      list.push(entry);
      this._revisions[this.activeSlideId] = list;
      writeJSON(revisionsKey(this.planId), this._revisions);

      this.revisionNote = '';
      this.refreshRevisions();
      this.showToast(`Revisi v${versionNo} tersimpan di localStorage`);
    },

    restoreRevision(revision) {
      if (!revision?.restorable || !revision.konva_json) {
        this.showToast('Revisi mock — tidak ada isi kanvas tersimpan');
        return;
      }
      restoreContent(revision.konva_json);
      this.deselect();
      this.commit();
      this.showToast(`Revisi v${revision.version_no} dipulihkan`);
    },

    /* ========================================================
     * Export & Preview (ala Google Slides)
     * ====================================================== */
    exportPNG() {
      if (!stage) return;
      const url = captureDataUrl(2);
      const slide = this.slides.find((item) => item.id === this.activeSlideId);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `slide-${slide?.slide_order ?? 1}.png`;
      anchor.click();
      this.showToast('Slide diekspor sebagai PNG');
    },

    openPresent() {
      if (!stage) return;
      this.present.image = captureDataUrl(1);
      this.present.open = true;
      document.body.style.overflow = 'hidden';
    },

    closePresent() {
      this.present.open = false;
      document.body.style.overflow = '';
    },

    presentGo(delta) {
      const index = this.slides.findIndex((slide) => slide.id === this.activeSlideId);
      const target = this.slides[index + delta];
      if (!target) return;
      this.selectSlide(target.id);
      this.present.image = captureDataUrl(1);
    },

    /* ========================================================
     * Catatan pembicara & sinkron tugas
     * ====================================================== */
    updateNotes() {
      this._store.notes = this._store.notes ?? {};
      this._store.notes[this.activeSlideId] = this.slideNotes;
      this.persistSlides();
    },

    updateTitle() {
      const slide = this.slides.find((item) => item.id === this.activeSlideId);
      if (!slide) return;
      const value = this.title.trim() || `Slide ${slide.slide_order}`;
      slide.title = value;
      this.title = value;

      // Aturan AGENTS.md #7 — sinkron ke tasks.title via ep_slide_id
      syncSlideTitle(slide.id, value);
      this.persistSlides();
    },

    updateAssignment() {
      const slide = this.slides.find((item) => item.id === this.activeSlideId);
      if (!slide) return;

      slide.is_task = this.isTask;
      slide.target_division_id = this.isTask ? this.targetDivisionId : null;
      slide.assigned_pic_user_id = this.isTask ? this.assignedPicUserId : null;
      slide.due_date = this.isTask ? this.dueDate : null;

      if (this.isTask) this.ensureTaskExists(slide);
      this.persistSlides();
    },

    /** Aturan ERD: slide is_task = true → tepat 1 baris tasks via ep_slide_id */
    ensureTaskExists(slide) {
      const existing = tasks.find((task) => task.ep_slide_id === slide.id);
      if (existing) {
        existing.pic_user_id = slide.assigned_pic_user_id ?? existing.pic_user_id;
        existing.division_id = slide.target_division_id ?? existing.division_id;
        existing.due_date = slide.due_date ?? existing.due_date;
        return;
      }
      tasks.push({
        id: Math.max(0, ...tasks.map((task) => task.id)) + 1,
        division_id: slide.target_division_id ?? 1,
        client_id: this.planId === 1 ? 1 : 3,
        ep_slide_id: slide.id,
        source_type: 'editorial_plan',
        title: slide.title,
        priority: 'medium',
        pic_user_id: slide.assigned_pic_user_id ?? null,
        status: 'not_started',
        start_date: new Date().toISOString().slice(0, 10),
        due_date: slide.due_date ?? null,
        result_url: null,
        finished_at: null,
      });
    },

    /* ========================================================
     * Util UI & shortcut keyboard
     * ====================================================== */
    handleKeydown(event) {
      const tag = event.target?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      // Mode preview: navigasi slide + tutup
      if (this.present.open) {
        if (event.key === 'Escape') this.closePresent();
        if (event.key === 'ArrowRight' || event.key === 'PageDown') this.presentGo(1);
        if (event.key === 'ArrowLeft' || event.key === 'PageUp') this.presentGo(-1);
        return;
      }

      if (typing) return;

      const ctrl = event.ctrlKey || event.metaKey;

      if (ctrl && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        event.shiftKey ? this.redo() : this.undo();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        this.redo();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'c') {
        this.copySelected();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'x') {
        event.preventDefault();
        this.cutSelected();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'v') {
        this.pasteClipboard();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        this.duplicateSelected();
        return;
      }
      if (ctrl && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        this.selectAll();
        return;
      }
      if (ctrl && (event.key === '+' || event.key === '=')) {
        event.preventDefault();
        this.zoomIn();
        return;
      }
      if (ctrl && event.key === '-') {
        event.preventDefault();
        this.zoomOut();
        return;
      }
      if (ctrl && event.key === '0') {
        event.preventDefault();
        this.zoomReset();
        return;
      }

      const step = event.shiftKey ? 10 : 1;
      const arrows = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (arrows[event.key] && this.selectedCount) {
        event.preventDefault();
        this.nudgeSelected(...arrows[event.key]);
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (this.selectedCount) {
          event.preventDefault();
          this.deleteSelected();
        }
        return;
      }
      if (event.key === 'Escape') this.deselect();
    },

    showToast(message) {
      this.toast = message;
      window.clearTimeout(this._toastTimer);
      this._toastTimer = window.setTimeout(() => {
        this.toast = '';
      }, 2600);
    },

    goBack() {
      window.location.href = '/layer3';
    },
  };
}
