// In-memory editing session: the pages being reviewed before "Save PDF".
import { useSyncExternalStore } from 'react';

import type { FilterId } from './filters';
import { defaultDocName, newId, type Doc, type Page } from './library';
import type { Rotation } from './render';
import { getSettings } from './settings';

export type Draft = { docId?: string; name: string; pages: Page[] };

let draft: Draft = { name: '', pages: [] };
const listeners = new Set<() => void>();

function set(next: Draft) {
  draft = next;
  listeners.forEach((l) => l());
}

export function useDraft(): Draft {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => draft,
  );
}

export const getDraft = () => draft;

const toPages = (srcs: string[]): Page[] =>
  srcs.map((src) => ({ id: newId(), src, filter: getSettings().defaultFilter, rotation: 0 }));

export function startDraft(srcs: string[]) {
  set({ name: defaultDocName(), pages: toPages(srcs) });
}

export function editDoc(doc: Doc) {
  set({ docId: doc.id, name: doc.name, pages: doc.pages.map((p) => ({ ...p })) });
}

export function addPages(srcs: string[]) {
  set({ ...draft, pages: [...draft.pages, ...toPages(srcs)] });
}

export function setName(name: string) {
  set({ ...draft, name });
}

export function setFilter(pageId: string, filter: FilterId) {
  set({ ...draft, pages: draft.pages.map((p) => (p.id === pageId ? { ...p, filter } : p)) });
}

export function setFilterAll(filter: FilterId) {
  set({ ...draft, pages: draft.pages.map((p) => ({ ...p, filter })) });
}

export function rotatePage(pageId: string, dir: 1 | -1 = -1) {
  set({
    ...draft,
    pages: draft.pages.map((p) =>
      p.id === pageId ? { ...p, rotation: (((p.rotation + dir * 90) % 360) + 360) % 360 as Rotation } : p,
    ),
  });
}

export function removePage(pageId: string) {
  set({ ...draft, pages: draft.pages.filter((p) => p.id !== pageId) });
}

export function movePage(pageId: string, delta: -1 | 1) {
  const i = draft.pages.findIndex((p) => p.id === pageId);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= draft.pages.length) return;
  const pages = [...draft.pages];
  [pages[i], pages[j]] = [pages[j], pages[i]];
  set({ ...draft, pages });
}

export function clearDraft() {
  set({ name: '', pages: [] });
}
