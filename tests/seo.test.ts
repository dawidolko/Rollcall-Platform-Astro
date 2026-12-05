/*
 * Unit tests for the search snippet helpers and the JSON-LD serializer: long titles are
 * clipped at a word boundary within the limit, and a value that tries to close the script
 * element stays inside it and parses back to the same data.
 */
import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from '../src/lib/json-ld';
import { brandTitle, clip, fitText, TITLE_MAX } from '../src/lib/seo';

const separators = String.fromCharCode(0x2028, 0x2029);
const hostile = `</script><script>alert(1)</script> & ${separators}`;

describe('serializeJsonLd', () => {
  it('never lets a value close the script element', () => {
    const text = serializeJsonLd({ '@type': 'Person', name: hostile });
    expect(text).not.toMatch(/<\/script/i);
    expect(text).not.toMatch(/[<>&]/);
    expect([...separators].some((char) => text.includes(char))).toBe(false);
  });

  it('parses back to the original value', () => {
    expect(JSON.parse(serializeJsonLd({ name: hostile }))).toEqual({ name: hostile });
  });
});

describe('snippet helpers', () => {
  const official =
    'Wniosek o skrócenie terminu, o którym mowa w art. 54 ust. 5 regulaminu Sejmu w sprawie sprawozdania';

  it('clips at a word boundary with an ellipsis', () => {
    const short = clip(official, 49);
    expect(short.length).toBeLessThanOrEqual(49);
    expect(short.endsWith('…')).toBe(true);
    expect(official.startsWith(short.slice(0, -1))).toBe(true);
    expect(clip('Krótki tytuł', 49)).toBe('Krótki tytuł');
  });

  it('keeps a branded title within the limit', () => {
    expect(brandTitle(official).length).toBeLessThanOrEqual(TITLE_MAX);
    expect(brandTitle(official).endsWith(' · Rollcall')).toBe(true);
  });

  it('picks the longest wording that fits', () => {
    expect(fitText(['a'.repeat(70), 'b'.repeat(40), 'c'], 60)).toBe('b'.repeat(40));
  });
});
