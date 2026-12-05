/*
 * Tests for the post-build HTML injection: text that holds $&, $', $` or $1 is inserted
 * literally and never splices other parts of the page into it.
 */
import { describe, expect, it } from 'vitest';
import { insertAfter } from '../scripts/lib/inject.mjs';

describe('insertAfter', () => {
  it('inserts replacement patterns literally', () => {
    const page =
      '<html><head lang="pl"><title>x</title></head><body><header></header></body></html>';
    const tag = `<meta name="note" content="Poseł $' and $& and $\` and $1">`;
    const html = insertAfter(page, /<head(\s[^>]*)?>/i, tag);
    expect(html).toBe(
      `<html><head lang="pl">${tag}<title>x</title></head><body><header></header></body></html>`,
    );
    expect(html.match(/<head/g)).toHaveLength(2);
  });
});
