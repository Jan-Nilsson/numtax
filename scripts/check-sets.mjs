/*
 * Checks the Sets catalogue against the executable property registry.
 *
 *   node scripts/check-sets.mjs
 *
 * - every property in js/registry.js has exactly one set (matched by `key`)
 * - ids are unique and every `related` id exists
 * - densities have a valid status and, when positive, match the measured fraction
 * - the listed `terms` are strictly increasing and are exactly the smallest
 *   members found by the real predicate (within the property's scan limit)
 */

import { SETS, CATEGORIES } from "../js/sets/registry.js";
import { PROPERTY_REGISTRY } from "../js/registry.js";

const problems = [];
const fail = (message) => problems.push(message);

const ids = new Set();
for (const set of SETS) {
  if (ids.has(set.id)) fail(`duplicate id: ${set.id}`);
  ids.add(set.id);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(set.id)) fail(`bad id: ${set.id}`);
  if (!CATEGORIES[set.category]) fail(`${set.id}: unknown category ${set.category}`);
  if (!set.name || !set.definition) fail(`${set.id}: missing name or definition`);

  for (let i = 1; i < set.terms.length; i++) {
    if (!(set.terms[i] > set.terms[i - 1])) {
      fail(`${set.id}: terms are not strictly increasing`);
      break;
    }
  }
}

const STATUSES = ["proven", "conjectured", "empirical", "open"];
const KINDS = ["natural", "none"];

for (const set of SETS) {
  const density = set.density;

  if (!density) {
    fail(`${set.id}: missing density`);
    continue;
  }

  if (!STATUSES.includes(density.status)) fail(`${set.id}: bad density status ${density.status}`);
  if (!KINDS.includes(density.kind)) fail(`${set.id}: bad density kind ${density.kind}`);
  if (density.kind === "none" && !(density.upperAbove > density.lowerBelow)) {
    fail(`${set.id}: a density that does not exist needs upperAbove > lowerBelow`);
  }
  if (density.kind !== "none" && density.value === null && density.approx == null && density.status !== "open") {
    fail(`${set.id}: density has neither value nor approx`);
  }
  if (density.approx != null && !(density.approx >= 0 && density.approx <= 1)) {
    fail(`${set.id}: density approx outside [0, 1]`);
  }
  if (density.status === "proven" && !density.source) fail(`${set.id}: proven density needs a source`);
}

for (const set of SETS) {
  for (const related of set.related) {
    if (!ids.has(related)) fail(`${set.id}: unknown related id ${related}`);
    if (related === set.id) fail(`${set.id}: relates to itself`);
  }
}

const byKey = new Map();
for (const set of SETS) {
  if (!set.key) continue;
  if (byKey.has(set.key)) fail(`${set.id}: key ${set.key} already used by ${byKey.get(set.key).id}`);
  byKey.set(set.key, set);
}

for (const property of PROPERTY_REGISTRY) {
  const set = byKey.get(property.key);

  if (!set) {
    fail(`property ${property.key} has no set`);
    continue;
  }

  if (set.category !== property.category) {
    fail(`${set.id}: category ${set.category} differs from property category ${property.category}`);
  }

  // Positive densities are compared with the measured fraction up to 10^6.
  const density = set.density;

  if (density && density.approx > 0 && density.approx < 1) {
    const limit = Math.min(property.maxCount, 1_000_000);
    let members = 0;
    for (let n = 1; n <= limit; n++) if (property.predicate(n)) members++;

    const measured = members / limit;
    if (Math.abs(measured - density.approx) > 0.01) {
      fail(`${set.id}: density ${density.approx} differs from measured ${measured.toFixed(4)} up to ${limit}`);
    }
  }

  const expected = [];
  const limit = property.maxCount;
  for (let n = 0; n <= limit && expected.length < set.terms.length; n++) {
    if (property.predicate(n)) expected.push(n);
  }

  // A very short list reads as the whole of a small set (Wilson, Wieferich, Fermat,
  // perfect numbers), so it
  // must not omit a member inside the scanned range.
  if (set.terms.length < 6) {
    const last = set.terms[set.terms.length - 1];
    const extra = [];
    for (let n = last + 1; n <= property.maxCount && extra.length < 1; n++) {
      if (property.predicate(n)) extra.push(n);
    }
    if (extra.length) {
      fail(`${set.id}: short term list omits the member ${extra[0]} (<= maxCount)`);
    }
  }

  if (expected.join(",") !== set.terms.join(",")) {
    fail(
      `${set.id}: terms differ from ${property.key}\n` +
      `    listed:   ${set.terms.join(", ")}\n` +
      `    computed: ${expected.join(", ")}`
    );
  }
}

for (const key of byKey.keys()) {
  if (!PROPERTY_REGISTRY.some((property) => property.key === key)) {
    fail(`unknown property key: ${key}`);
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`);
  for (const problem of problems) console.error(" - " + problem);
  process.exit(1);
}

console.log(`OK: ${SETS.length} sets, ${byKey.size} linked to properties.`);
