/*
 * Text search shared by the member, vote and ballot lists. Letters are compared without accents
 * and case, so "wisniewska" finds "Wiśniewska", and every typed word has to be present, in any
 * order.
 */

export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .toLowerCase();
}

export function matcher(query: string): (haystack: string) => boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return (haystack) => {
    const text = fold(haystack);
    return words.every((word) => text.includes(word));
  };
}
