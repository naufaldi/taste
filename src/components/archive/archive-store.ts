import { useSyncExternalStore } from 'react';

// The index filters live in the sidebar island and the saves in the page
// island; both import this module, so they share one filter.
export interface ArchiveFilter {
  query: string;
  topic: string;
}

let filter: ArchiveFilter = { query: '', topic: 'all' };
const listeners = new Set<() => void>();

export function setArchiveFilter(next: Partial<ArchiveFilter>) {
  filter = { ...filter, ...next };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const read = () => filter;

export function useArchiveFilter() {
  return useSyncExternalStore(subscribe, read, read);
}
