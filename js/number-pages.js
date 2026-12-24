/*
 * Numtax: the numbers that have a page of their own (numbers/<n>/), written
 * by scripts/build-pages.mjs:
 *
 *   - every number from 0 to 100;
 *   - the notable numbers up to 100,000, those with many properties
 *     (js/notable.js);
 *   - every number up to 100,000 that the Sets catalogue lists among the
 *     first members of a set (1729, 6174, 65537, …).
 */
import { NOTABLE_NUMBERS } from './notable.js';

export const SMALL_NUMBER_PAGES = 100;
export const LISTED_NUMBER_LIMIT = 100000;

export function numberPages(sets) {
  const numbers = new Set(Array.from({ length: SMALL_NUMBER_PAGES + 1 }, (_, n) => n));

  for (const [n] of NOTABLE_NUMBERS) numbers.add(n);

  for (const set of sets) {
    for (const n of set.terms ?? []) {
      if (Number.isSafeInteger(n) && n >= 0 && n <= LISTED_NUMBER_LIMIT) numbers.add(n);
    }
  }

  return [...numbers].sort((a, b) => a - b);
}
