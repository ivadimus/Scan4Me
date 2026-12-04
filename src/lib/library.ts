// Document library persisted as one JSON file in the app's Documents folder.
//
// Documents/
//   PDF/<name>.pdf          ← visible in the iPhone Files app ("On My iPhone › Scan4Me")
//   .data/library.json      ← index (dot-folder, hidden from Files)
//   .data/<docId>/<pageId>.jpg  ← original scans, so filters stay re-editable
import { Directory, File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import type { FilterId } from './filters';
import type { Rotation } from './render';

export type Page = { id: string; src: string; filter: FilterId; rotation: Rotation };

export type Doc = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  pages: Page[];
  pdfUri?: string;
  thumbUri?: string;
};

export const dataDir = () => new Directory(Paths.document, '.data');
export const pdfDir = () => new Directory(Paths.document, 'PDF');
const indexFile = () => new File(dataDir(), 'library.json');

export function ensureDirs() {
  for (const d of [dataDir(), pdfDir()]) if (!d.exists) d.create({ intermediates: true });
}

let docs: Doc[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function load() {
  if (loaded) return;
  loaded = true;
  try {
    ensureDirs();
    const f = indexFile();
    if (f.exists) docs = JSON.parse(f.textSync()) as Doc[];
  } catch (e) {
    console.warn('library load failed', e);
    docs = [];
  }
}

function persist() {
  ensureDirs();
  const f = indexFile();
  if (!f.exists) f.create();
  f.write(JSON.stringify(docs));
  emit();
}

export function useDocs(): Doc[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return docs;
    },
  );
}

export function getDoc(id: string): Doc | undefined {
  load();
  return docs.find((d) => d.id === id);
}

export function upsertDoc(doc: Doc) {
  load();
  const i = docs.findIndex((d) => d.id === doc.id);
  docs = i >= 0 ? docs.map((d) => (d.id === doc.id ? doc : d)) : [doc, ...docs];
  docs = [...docs].sort((a, b) => b.updatedAt - a.updatedAt);
  persist();
}

export function renameDoc(id: string, name: string) {
  const d = getDoc(id);
  if (!d) return;
  let pdfUri = d.pdfUri;
  // Keep the PDF's file name in sync with the document name.
  try {
    if (pdfUri) {
      const f = new File(pdfUri);
      const base = name.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) || 'Документ';
      let target = new File(pdfDir(), `${base}.pdf`);
      for (let n = 2; target.exists && target.uri !== f.uri; n++) target = new File(pdfDir(), `${base} (${n}).pdf`);
      if (f.exists && target.uri !== f.uri) {
        f.moveSync(target);
        pdfUri = target.uri;
      }
    }
  } catch (e) {
    console.warn('pdf rename failed', e);
  }
  upsertDoc({ ...d, name, pdfUri, updatedAt: Date.now() });
}

export function deleteDoc(id: string) {
  load();
  const d = docs.find((x) => x.id === id);
  if (!d) return;
  try {
    const dir = new Directory(dataDir(), id);
    if (dir.exists) dir.delete();
    if (d.pdfUri) {
      const pdf = new File(d.pdfUri);
      if (pdf.exists) pdf.delete();
    }
  } catch (e) {
    console.warn('delete failed', e);
  }
  docs = docs.filter((x) => x.id !== id);
  persist();
}

export function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function defaultDocName(date = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `Скан ${p(date.getDate())}.${p(date.getMonth() + 1)}.${date.getFullYear()} ${p(date.getHours())}-${p(date.getMinutes())}`;
}
