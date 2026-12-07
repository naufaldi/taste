import { useSyncExternalStore } from 'react';

// The index filters live in the sidebar island and the saves in the page
// island; both import this module, so they share one filter.
interface ArchiveFilter {
  query: string;
  topic: string;
}

let filter: ArchiveFilter = { query: '', topic: 'all' };
const listeners = new Set<() => void>();
const beforeChange = new Set<() => void>();

/** Runs right before the filter changes, so the results can measure themselves. */
export function onArchiveWillChange(listener: () => void) {
  beforeChange.add(listener);
  return () => {
    beforeChange.delete(listener);
  };
}

export function setArchiveFilter(next: Partial<ArchiveFilter>) {
  for (const listener of beforeChange) listener();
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
