/*
 * Safe HTML injection for the post-build scripts. String.replace with a string
 * replacement expands $&, $', $` and $1 inside the inserted text, so data that
 * holds those sequences could splice other parts of the page into it. This
 * helper passes a function instead, which inserts the text exactly as given.
 */

export const insertAfter = (html, pattern, content) =>
  html.replace(pattern, (match) => `${match}${content}`);
