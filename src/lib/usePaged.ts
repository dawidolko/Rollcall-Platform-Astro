/*
 * Paging shared by the list islands: the page and its size, the rows in view and a jump that
 * brings the reader back to the top of the list. The focus moves to the result line there, so
 * a keyboard or screen reader user continues from the first new row, not from the pager.
 */
import { computed, nextTick, ref, type Ref } from 'vue';

export function usePaged<T>(rows: Ref<T[]>, defaultSize: number) {
  const page = ref(1);
  const size = ref(defaultSize);
  const top = ref<Pick<HTMLElement, 'focus' | 'scrollIntoView'> | null>(null);

  const pageCount = computed(() => Math.max(1, Math.ceil(rows.value.length / size.value)));
  const current = computed(() => Math.min(page.value, pageCount.value));
  const visible = computed(() =>
    rows.value.slice((current.value - 1) * size.value, current.value * size.value),
  );

  async function goTo(value: number): Promise<void> {
    page.value = value;
    await nextTick();
    top.value?.focus({ preventScroll: true });
    top.value?.scrollIntoView({ block: 'start' });
  }

  function resize(value: number): void {
    const first = (current.value - 1) * size.value;
    size.value = value;
    page.value = Math.floor(first / value) + 1;
  }

  return { page, size, top, current, visible, goTo, resize };
}
