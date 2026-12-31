/*
 * Reads and writes list state (page, page size, search text, filters) in the URL query string
 * so every filtered or paginated view is linkable and survives a reload.
 */

export const ALL = 'all';
export const PAGE_SIZES = [10, 25, 50] as const;

export interface ListState {
  page: number;
  size: number;
  q: string;
  filters: Record<string, string>;
}

export function readListState(filterKeys: string[], defaultSize = 25): ListState {
  const params = new URLSearchParams(window.location.search);
  const rawSize = Number(params.get('size'));
  const size = (PAGE_SIZES as readonly number[]).includes(rawSize) ? rawSize : defaultSize;
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const filters: Record<string, string> = {};
  for (const key of filterKeys) filters[key] = params.get(key) ?? '';
  return { page, size, q: params.get('q') ?? '', filters };
}

export function writeListState(state: ListState, defaults: { size: number }): void {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  for (const [key, value] of Object.entries(state.filters)) {
    if (value) params.set(key, value);
  }
  if (state.size !== defaults.size) params.set('size', String(state.size));
  if (state.page > 1) params.set('page', String(state.page));
  const query = params.toString();
  const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', next);
}

export function pageWindow(current: number, total: number): Array<number | null> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const ordered = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | null> = [];
  for (const page of ordered) {
    const previous = result[result.length - 1];
    if (typeof previous === 'number' && page - previous > 1) result.push(null);
    result.push(page);
  }
  return result;
}
