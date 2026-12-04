// Draft → PDF. Each page is rendered (filter + rotation) to JPEG and laid out
// one image per page, then iOS's WebKit print engine writes the PDF (expo-print).
import { Directory, File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import type { Draft } from './draft';
import { dataDir, ensureDirs, getDoc, newId, pdfDir, upsertDoc, type Doc, type Page } from './library';
import { renderPageBase64, renderPageToFile } from './render';
import { getSettings } from './settings';

const PAGE_PT = { A4: { w: 595, h: 842 }, Letter: { w: 612, h: 792 } };

function safeFileName(name: string) {
  const cleaned = name.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  return (cleaned || 'Документ').slice(0, 80);
}

/** Copies scanner temp files into the doc's private folder so they survive app restarts. */
function persistPages(docDir: Directory, pages: Page[]): Page[] {
  if (!docDir.exists) docDir.create({ intermediates: true });
  return pages.map((p) => {
    if (p.src.startsWith(docDir.uri)) return p;
    const dest = new File(docDir, `${p.id}.jpg`);
    if (!dest.exists) new File(p.src).copySync(dest);
    return { ...p, src: dest.uri };
  });
}

function cleanupOrphans(docDir: Directory, keep: Page[]) {
  const keepUris = new Set(keep.map((p) => p.src));
  for (const item of docDir.list()) {
    if (item instanceof File && item.name !== 'thumb.jpg' && !keepUris.has(item.uri)) item.delete();
  }
}

function buildHtml(images: { base64: string; width: number; height: number }[], size: { w: number; h: number }) {
  const pages = images
    .map(
      (img) => `<div class="page"><img src="data:image/jpeg;base64,${img.base64}" /></div>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"/>
<style>
  @page { size: ${size.w}pt ${size.h}pt; margin: 0; }
  html, body { margin: 0; padding: 0; }
  .page { width: ${size.w}pt; height: ${size.h}pt; display: flex; align-items: center; justify-content: center;
          page-break-after: always; break-after: page; overflow: hidden; }
  .page:last-child { page-break-after: auto; break-after: auto; }
  img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style></head><body>${pages}</body></html>`;
}

export async function saveDraftAsPdf(draft: Draft, onProgress?: (done: number, total: number) => void): Promise<Doc> {
  if (!draft.pages.length) throw new Error('Нет страниц');
  ensureDirs();
  const id = draft.docId ?? newId();
  const existing = draft.docId ? getDoc(draft.docId) : undefined;
  const docDir = new Directory(dataDir(), id);
  const pages = persistPages(docDir, draft.pages);

  const total = pages.length;
  const rendered = [];
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    rendered.push(await renderPageBase64(p.src, p.filter, p.rotation, 2200, 85));
    onProgress?.(i + 1, total);
  }

  const size = PAGE_PT[getSettings().pageSize];
  const { uri: tmpPdf } = await Print.printToFileAsync({
    html: buildHtml(rendered, size),
    width: size.w,
    height: size.h,
    margins: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  // Place the PDF in Documents/PDF with a human-readable, unique name.
  const base = safeFileName(draft.name);
  if (existing?.pdfUri) {
    const old = new File(existing.pdfUri);
    if (old.exists) old.delete();
  }
  let target = new File(pdfDir(), `${base}.pdf`);
  for (let n = 2; target.exists; n++) target = new File(pdfDir(), `${base} (${n}).pdf`);
  new File(tmpPdf).moveSync(target);

  const thumb = new File(docDir, 'thumb.jpg');
  await renderPageToFile(pages[0].src, pages[0].filter, pages[0].rotation, thumb, 480);
  cleanupOrphans(docDir, pages);

  const now = Date.now();
  const doc: Doc = {
    id,
    name: draft.name.trim() || base,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    pages,
    pdfUri: target.uri,
    thumbUri: `${thumb.uri}?v=${now}`, // cache-bust for <Image>
  };
  upsertDoc(doc);
  return doc;
}

export async function sharePdf(doc: Doc) {
  if (!doc.pdfUri) return;
  await Sharing.shareAsync(doc.pdfUri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: doc.name,
  });
}

/** Native QuickLook preview: pinch-zoom, page scroll, and iOS Markup (draw / sign). */
export async function previewPdf(doc: Doc) {
  if (!doc.pdfUri) return;
  await new File(doc.pdfUri).preview();
}
