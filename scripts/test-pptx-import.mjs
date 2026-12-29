/**
 * Smoke test parser PPTX v3 (node scripts/test-pptx-import.mjs).
 * Membangun fixture .pptx lalu memvalidasi hasil parse: transform group,
 * rotasi, warna tema, font asli, spasi paragraf, bullet, dash, panah,
 * background (slide → layout → master), tabel (merge/fill/border),
 * field slidenum, dan skala per-sumbu (non-16:9).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import JSZip from 'jszip';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM();
globalThis.DOMParser = window.DOMParser;

const { importPptx } = await import('../resources/js/utils/pptxImporter.js');

const PNG_1PX =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const theme = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Test">
  <a:themeElements><a:clrScheme name="Test">
    <a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>
    <a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>
    <a:dk2><a:srgbClr val="44546A"/></a:dk2>
    <a:lt2><a:srgbClr val="E7E6E6"/></a:lt2>
    <a:accent1><a:srgbClr val="FF0000"/></a:accent1>
    <a:accent2><a:srgbClr val="00B050"/></a:accent2>
    <a:accent3><a:srgbClr val="0070C0"/></a:accent3>
    <a:accent4><a:srgbClr val="FFC000"/></a:accent4>
    <a:accent5><a:srgbClr val="5B9BD5"/></a:accent5>
    <a:accent6><a:srgbClr val="70AD47"/></a:accent6>
  </a:clrScheme></a:themeElements>
</a:theme>`;

const presentation169 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldSz cx="12192000" cy="6858000"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

const presentation43 = presentation169.replace('cx="12192000"', 'cx="9144000"');

const slide1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="F1F5F9"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="914400" y="685800"/><a:ext cx="6858000" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr anchor="t" lIns="0" rIns="0" tIns="0" bIns="0"/><a:lstStyle/>
        <a:p><a:r><a:rPr lang="id-ID"/><a:t>Judul </a:t></a:r><a:r><a:rPr b="1" lang="id-ID" sz="4000" strike="sngStrike" spc="100"><a:latin typeface="Cambria"/><a:solidFill><a:srgbClr val="F7F1E6"/></a:solidFill></a:rPr><a:t>Contoh Slide</a:t></a:r><a:endParaRPr sz="4000"/></a:p>
      </p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="3" name="Kotak"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm rot="5400000"><a:off x="914400" y="2286000"/><a:ext cx="1371600" cy="1371600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
        <a:solidFill><a:srgbClr val="4F46E5"/></a:solidFill>
        <a:ln w="12700"><a:solidFill><a:srgbClr val="111111"/></a:solidFill><a:prstDash val="dash"/></a:ln></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="id-ID"/></a:p></p:txBody>
    </p:sp>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="5" name="Multibaris"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="3657600" y="2286000"/><a:ext cx="3657600" cy="2743200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr anchor="t" lIns="0" rIns="0" tIns="0" bIns="0"/><a:lstStyle/>
        <a:p><a:r><a:rPr lang="id-ID" sz="2000"><a:latin typeface="Roboto Mono"/></a:rPr><a:t>Baris satu</a:t></a:r><a:br/><a:r><a:rPr lang="id-ID" sz="2000"><a:latin typeface="Roboto Mono"/></a:rPr><a:t>Baris dua</a:t></a:r></a:p>
        <a:p><a:pPr marL="171450" indent="-171450"><a:spcBef><a:spcPts val="800"/></a:spcBef><a:lnSpc><a:spcPct val="150000"/></a:lnSpc><a:buChar char="•"/></a:pPr><a:r><a:rPr lang="id-ID" sz="2000"/><a:t>Item bullet</a:t></a:r></a:p>
        <a:p><a:pPr><a:buAutoNum type="arabicPeriod" startAt="1"/></a:pPr><a:r><a:rPr lang="id-ID" sz="2000"/><a:t>Item nomor</a:t></a:r></a:p>
      </p:txBody>
    </p:sp>
    <p:pic>
      <p:nvPicPr><p:cNvPr id="4" name="Gambar"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
      <p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
      <p:spPr><a:xfrm><a:off x="8229600" y="2286000"/><a:ext cx="1828800" cy="1828800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
    </p:pic>
    <p:cxnSp>
      <p:nvCxnSpPr><p:cNvPr id="6" name="Panah"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr>
      <p:spPr><a:xfrm flipH="1"><a:off x="3657600" y="5486400"/><a:ext cx="2743200" cy="0"/></a:xfrm>
        <a:prstGeom prst="straightConnector1"><a:avLst/></a:prstGeom>
        <a:ln w="19050"><a:solidFill><a:srgbClr val="111111"/></a:solidFill><a:tailEnd type="triangle"/></a:ln></p:spPr>
    </p:cxnSp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;

const slide2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:grpSp>
      <p:nvGrpSpPr><p:cNvPr id="2" name="Grup"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="1000000" y="1000000"/><a:ext cx="2000000" cy="2000000"/><a:chOff x="0" y="0"/><a:chExt cx="1000000" cy="1000000"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="DiDalamGrup"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="250000" y="250000"/><a:ext cx="500000" cy="500000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:solidFill><a:schemeClr val="accent1"/></a:solidFill></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="id-ID"/></a:p></p:txBody>
      </p:sp>
    </p:grpSp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;

const slide43 = slide1
  .replace('cx="12192000"', 'cx="9144000"')
  .replace('<a:off x="914400" y="685800"/>', '<a:off x="8229600" y="5943600"/>')
  .replace('<a:ext cx="6858000" cy="1143000"/>', '<a:ext cx="914400" cy="914400"/>');

/* ---------- fixture Tahap 1: tabel, layout, master, slidenum ---------- */

const slide3 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="Judul"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="457200" y="274320"/><a:ext cx="6858000" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="2000"/><a:t>Slide Tabel</a:t></a:r></a:p></p:txBody>
    </p:sp>
    <p:graphicFrame>
      <p:nvGraphicFramePr><p:cNvPr id="10" name="Tabel"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>
      <p:xfrm><a:off x="1000000" y="1000000"/><a:ext cx="5000000" cy="1200000"/></p:xfrm>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl>
        <a:tblPr><a:noFill/><a:tableStyleId>{C3CC94A9-6FD3-4604-A50D-E59C3C68AD1D}</a:tableStyleId></a:tblPr>
        <a:tblGrid><a:gridCol w="2000000"/><a:gridCol w="3000000"/></a:tblGrid>
        <a:tr h="400000"><a:tc>
          <a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1400"/><a:t>Header Gabung</a:t></a:r></a:p></a:txBody>
          <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr" gridSpan="2">
            <a:lnL w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnL>
            <a:lnR w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnR>
            <a:lnT w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnT>
            <a:lnB w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnB>
            <a:solidFill><a:srgbClr val="EFE6D6"/></a:solidFill>
          </a:tcPr>
        </a:tc></a:tr>
        <a:tr h="400000">
          <a:tc>
            <a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1400"/><a:t>Kiri</a:t></a:r></a:p></a:txBody>
            <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr" rowSpan="2">
              <a:lnL w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnL>
              <a:lnR w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnR>
              <a:lnT w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnT>
              <a:lnB w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnB>
            </a:tcPr>
          </a:tc>
          <a:tc>
            <a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1400"/><a:t>Kanan-1</a:t></a:r></a:p></a:txBody>
            <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr">
              <a:lnL w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnL>
              <a:lnR w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnR>
              <a:lnT w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnT>
              <a:lnB w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnB>
            </a:tcPr>
          </a:tc>
        </a:tr>
        <a:tr h="400000">
          <a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="id-ID"/></a:p></a:txBody>
            <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr" vMerge="1"/></a:tc>
          <a:tc>
            <a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1400"/><a:t>Kanan-2</a:t></a:r></a:p></a:txBody>
            <a:tcPr marT="0" marB="0" marL="91440" marR="91440" anchor="ctr">
              <a:lnL w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnL>
              <a:lnR w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnR>
              <a:lnT w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnT>
              <a:lnB w="9525"><a:solidFill><a:srgbClr val="E3D8C5"/></a:solidFill></a:lnB>
            </a:tcPr>
          </a:tc>
        </a:tr>
      </a:tbl></a:graphicData></a:graphic>
    </p:graphicFrame>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="20" name="Nomor"/><p:cNvSpPr/><p:nvPr><p:ph type="sldNum"/></p:nvPr></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="10000000" y="6400800"/><a:ext cx="1600200" cy="274320"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="r"/><a:fld id="{00000000-1234-1234-1234-123412341234}" type="slidenum"><a:rPr lang="id-ID" sz="900"/><a:t>‹#›</a:t></a:fld></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;

const slide4 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp>
      <p:nvSpPr><p:cNvPr id="2" name="Judul"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="457200" y="274320"/><a:ext cx="6858000" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="2000"/><a:t>Slide Master</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;

const layout1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="custom" preserve="1">
  <p:cSld name="Layout Navy">
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="1F2F4A"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="6400800"/><a:ext cx="3000000" cy="274320"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1200"/><a:t>Footer Layout</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Title"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="274320"/><a:ext cx="6858000" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID"/><a:t>Judul Layout</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

const layout2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="custom" preserve="1">
  <p:cSld name="Layout Polos"><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
  </p:spTree></p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

const master1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="EEEEEE"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="MasterFooter"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="457200" y="6400800"/><a:ext cx="3000000" cy="274320"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID" sz="1200"/><a:t>Master Footer</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="SldNum"/><p:cNvSpPr/><p:nvPr><p:ph type="sldNum"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="10000000" y="6400800"/><a:ext cx="1600200" cy="274320"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID"/><a:t>‹#›</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldMaster>`;

const layoutRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

/** Susun rels slide: gambar + referensi layout */
function slideRels({ withImage, layout }) {
  const entries = [];
  if (withImage) {
    entries.push('<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/>');
  }
  if (layout) {
    entries.push(`<Relationship Id="rIdL" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout${layout}.xml"/>`);
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${entries.join('')}</Relationships>`;
}

const notes1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree>
    <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
    <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
    <p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
      <p:spPr><a:xfrm><a:off x="685800" y="4572000"/><a:ext cx="5486400" cy="3657600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="id-ID"/><a:t>Ini catatan pembicara contoh</a:t></a:r></a:p></p:txBody>
    </p:sp>
  </p:spTree></p:cSld>
</p:notes>`;

async function buildDeck({ presentation, slides, layouts = [], masters = [] }) {
  const zip = new JSZip();
  zip.file('ppt/presentation.xml', presentation);
  zip.file('ppt/theme/theme1.xml', theme);
  layouts.forEach((xml, index) => {
    zip.file(`ppt/slideLayouts/slideLayout${index + 1}.xml`, xml);
    zip.file(`ppt/slideLayouts/_rels/slideLayout${index + 1}.xml.rels`, layoutRels);
  });
  masters.forEach((xml, index) => {
    zip.file(`ppt/slideMasters/slideMaster${index + 1}.xml`, xml);
  });
  slides.forEach((slide, index) => {
    zip.file(`ppt/slides/slide${index + 1}.xml`, slide.xml);
    zip.file(`ppt/slides/_rels/slide${index + 1}.xml.rels`, slideRels(slide));
    if (slide.notes) zip.file(`ppt/notesSlides/notesSlide${index + 1}.xml`, slide.notes);
  });
  zip.file('ppt/media/image1.png', Buffer.from(PNG_1PX, 'base64'));
  return zip.generateAsync({ type: 'nodebuffer' });
}

const deck169 = await buildDeck({
  presentation: presentation169,
  slides: [
    { xml: slide1, withImage: true, notes: notes1 },
    { xml: slide2, withImage: false },
    { xml: slide3, withImage: false, layout: 1 },
    { xml: slide4, withImage: false, layout: 2 },
  ],
  layouts: [layout1, layout2],
  masters: [master1],
});

const deck43 = await buildDeck({
  presentation: presentation43,
  slides: [{ xml: slide43, withImage: false }],
});

const root = path.dirname(fileURLToPath(import.meta.url));
mkdirSync(path.join(root, '..', 'public', 'samples'), { recursive: true });
writeFileSync(path.join(root, '..', 'public', 'samples', 'contoh-impor.pptx'), deck169);

/* ---------- jalankan parser ---------- */
const result = await importPptx(deck169);
const s1 = result.slides[0];
const s2 = result.slides[1];
const s3 = result.slides[2];
const s4 = result.slides[3];

const titleBlock = s1.elements.find((el) => el.kind === 'textblock' && el.paragraphs.some((p) => p.text.includes('Judul')));
const titlePara = titleBlock?.paragraphs[0];
const box1 = s1.elements.find((el) => el.kind === 'rect' && el.fill === '#4f46e5');
const multiBlock = s1.elements.find((el) => el.kind === 'textblock' && el.paragraphs.some((p) => p.text.includes('Baris')));
const [p1, p2] = multiBlock?.paragraphs ?? [];
const p3 = multiBlock?.paragraphs?.[2];
const arrow = s1.elements.find((el) => el.kind === 'arrow');
const groupRect = s2.elements.find((el) => el.kind === 'rect');

const r43 = await importPptx(deck43);
const corner = r43.slides[0].elements.find((el) => el.kind === 'textblock');

/* tabel & field slide3 */
const tabel = s3.elements.find((el) => el.kind === 'table');
const selHeader = tabel?.cells.find((cell) => cell.col === 0 && cell.row === 0);
const selKiri = tabel?.cells.find((cell) => cell.col === 0 && cell.row === 1);
const selKanan2 = tabel?.cells.find((cell) => cell.col === 1 && cell.row === 2);
const footerLayout = s3.elements.find(
  (el) => el.fromLayout && el.kind === 'textblock' && el.paragraphs.some((p) => p.text.includes('Footer Layout'))
);
const masterFooter = s4.elements.find(
  (el) => el.fromLayout && el.kind === 'textblock' && el.paragraphs.some((p) => p.text.includes('Master Footer'))
);
const nomorSlide = s3.elements.find(
  (el) => el.kind === 'textblock' && el.paragraphs.some((p) => p.text.trim() === '3')
);

const S = 1280 / 12192000; // skala 16:9 fixture
const pt = (v) => v * 12700 * S;

const checks = [
  ['[umum] rasio 16:9', result.ratio === '16:9'],
  ['[umum] 4 slide & media terbaca', result.slides.length === 4 && Object.keys(result.media).length === 1],
  ['[umum] notes terbaca', (s1.notes ?? '').includes('catatan pembicara')],

  ['[teks] judul gabungan 2 run', Boolean(titlePara) && titlePara.text.includes('Judul Contoh Slide') && titlePara.runs.length === 2],
  ['[teks] posisi judul akurat (inset 0)', Math.abs(titlePara.x - 914400 * S) < 2 && Math.abs(titlePara.y - 685800 * S) < 2],
  ['[teks] ukuran 40pt diwariskan ke run polos', Math.abs(titlePara.fontSize - pt(40)) < 1.5 && Math.abs(titlePara.runs[0].fontSize - pt(40)) < 1.5],
  ['[teks] run polos mewarisi font/warna (Cambria krem)', titlePara.runs[0].fontFamily.startsWith('Cambria') && titlePara.runs[0].fill === '#f7f1e6'],
  ['[teks] bold per-run (run1 polos, run2 tebal)', titlePara.runs[0].bold === false && titlePara.runs[1].bold === true],
  ['[teks] font asli Roboto Mono', (p1?.fontFamily ?? '').startsWith('Roboto Mono')],
  ['[teks] line break <a:br/>', (p1?.text ?? '').includes('Baris satu\nBaris dua')],
  ['[teks] bullet • didepan', (p2?.text ?? '').startsWith('• ')],
  ['[teks] marL bullet (≈18px)', p2 && Math.abs(p2.x - (3657600 * S + 171450 * S)) < 2],
  ['[teks] spcBef 8pt antar paragraf', p2 && Math.abs(p2.y - (p1.y + p1.height) - pt(8)) < 2],
  ['[teks] indent hanging bullet (−171450 EMU)', p2 && Math.abs(p2.indent + 171450 * S) < 0.5],
  ['[teks] lnSpc 150% → faktor 1.8', p2 && Math.abs(p2.lineHeightFactor - 1.8) < 0.01],
  ['[teks] tinggi paragraf ikut lnSpc', p2 && Math.abs(p2.height - pt(20) * 1.8) < 2],
  ['[teks] buAutoNum → "1. " otomatis', (p3?.text ?? '').startsWith('1. ')],
  ['[teks] strike sngStrike → line-through', titlePara?.runs[1]?.strike === true],
  ['[teks] spc 1pt → letterSpacing px', titlePara && Math.abs(titlePara.runs[1].letterSpacing - pt(1)) < 0.5],

  ['[bentuk] dash prstDash → [8,4]', Array.isArray(box1?.dash) && box1.dash[0] === 8 && box1.dash[1] === 4],
  ['[bentuk] rotasi 90°', Math.abs((box1?.rotation ?? 0) - 90) < 0.01],
  ['[bentuk] warna #4f46e5', box1?.fill === '#4f46e5'],
  ['[garis] panah tailEnd → kind arrow', arrow?.kind === 'arrow' && arrow.tailArrow === true],
  ['[garis] arah flipH dibalik', arrow && Math.abs(arrow.points[0] - (3657600 + 2743200) * S) < 2],

  ['[bg] background F1F5F9', s1.bg === '#f1f5f9'],
  ['[media] gambar media://', s1.elements.some((el) => el.kind === 'image' && el.src.startsWith('media://'))],

  ['[group] elemen dalam grup', Boolean(groupRect)],
  ['[group] accent1 → #ff0000', groupRect?.fill === '#ff0000'],
  ['[group] posisi absolut akurat', groupRect && Math.abs(groupRect.x - 1500000 * S) < 2],
  ['[group] ukuran akurat', groupRect && Math.abs(groupRect.w - 1000000 * S) < 2],

  ['[tabel] tabel ter-parse', tabel?.kind === 'table'],
  ['[tabel] 2 kolom & 3 baris', tabel?.cols.length === 2 && tabel?.rows.length === 3],
  ['[tabel] merge sel → 4 sel', tabel?.cells.length === 4],
  ['[tabel] gridSpan=2 lebar gabungan', selHeader?.colSpan === 2 && Math.abs(selHeader.w - 5000000 * S) < 2],
  ['[tabel] rowSpan=2 tinggi gabungan', selKiri?.rowSpan === 2 && Math.abs(selKiri.h - 800000 * S) < 2],
  ['[tabel] posisi sel hasil merge v', selKanan2 && Math.abs(selKanan2.x - 3000000 * S) < 2 && Math.abs(selKanan2.y - 1800000 * S) < 2],
  ['[tabel] fill & border sel', selHeader?.fill === '#efe6d6' && selHeader?.stroke === '#e3d8c5'],
  ['[tabel] teks sel per paragraf', selHeader?.paragraphs?.[0]?.text.includes('Header Gabung')],
  ['[tabel] anchor tengah sel', selHeader?.anchor === 'ctr'],

  ['[field] slidenum → nomor slide asli', Boolean(nomorSlide)],
  ['[layout] bg warisan layout', s3.bg === '#1f2f4a'],
  ['[layout] shape non-placeholder ikut (fromLayout)', Boolean(footerLayout)],
  ['[layout] placeholder layout tidak ikut', !s3.elements.some((el) => el.paragraphs?.some((p) => p.text.includes('Judul Layout')))],
  ['[layout] judul slide bukan dari footer', s3.title.includes('Slide Tabel') && !s3.title.includes('Footer Layout')],
  ['[master] bg warisan master', s4.bg === '#eeeeee'],
  ['[master] shape master ikut (fromLayout)', Boolean(masterFooter)],
  ['[master] placeholder master tidak ikut', !s4.elements.some((el) => el.paragraphs?.some((p) => p.text.trim() === '‹#›'))],

  ['[non-16:9] deck 4:3 → 1:1', r43.ratio === '1:1'],
  ['[non-16:9] tepi kanan pas 1080', corner && Math.abs(corner.x + corner.w - 1080) < 4],
  ['[non-16:9] tepi bawah pas 1080', corner && Math.abs(corner.y + corner.h - 1080) < 4],
];

let failed = 0;
checks.forEach(([name, ok]) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed += 1;
});

console.log(`\nFixture: public/samples/contoh-impor.pptx (${deck169.length} bytes)`);
if (failed > 0) {
  console.error(`\n${failed} pemeriksaan GAGAL`);
  process.exit(1);
}
console.log(`Semua ${checks.length} pemeriksaan LULUS ✓`);
