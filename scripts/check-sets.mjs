/*
 * Checks the Sets catalogue against the executable property registry.
 *
 *   node scripts/check-sets.mjs
 *
 * - every property in js/registry.js has exactly one set (matched by `key`),
 *   in the same family and subfamily
 * - ids are unique, every `related` id exists, every set has a density
 * - the listed `terms` are strictly increasing and are exactly the smallest
 *   members found by the real predicate (within the property's scan limit)
 * - a derived set (no property) is rebuilt from its components, with exact
 *   generators for the sparse ones, and must list exactly its members
 * - every typed relation and partition of js/sets/relations.js holds on a
 *   large initial range of integers
 */

import { SETS, FAMILIES } from "../js/sets/registry.js";
import { PROPERTY_REGISTRY, PROPERTY_BY_KEY, FAMILY_REGISTRY, FAST } from "../js/registry.js";
import { RELATIONS, PARTITIONS } from "../js/sets/relations.js";
import { SET_BY_ID, member, table, maxCountOf, GENERATORS, driverOf, MAX } from "./lib/membership.mjs";

const problems = [];
const fail = (message) => problems.push(message);
const RELATION_LIMIT = 200_000;
const DERIVED_SCAN_LIMIT = 2_000_000;
const GENERATOR_CAP = 2_000_000;

/* ── families ── */

if (FAMILIES !== FAMILY_REGISTRY) fail("the Sets and property registries must share js/families.js");
for (const [family, info] of Object.entries(FAMILIES)) {
  if (!info.label || !info.description) fail(`family ${family}: missing label or description`);
  for (const subfamily of Object.keys(info.subfamilies)) {
    if (!SETS.some((set) => set.family === family && set.subfamily === subfamily)) {
      fail(`family ${family}: subfamily ${subfamily} has no set`);
    }
  }
}

/* ── identity, family, definition ── */

const ids = new Set();
for (const set of SETS) {
  if (ids.has(set.id)) fail(`duplicate id: ${set.id}`);
  ids.add(set.id);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(set.id)) fail(`bad id: ${set.id}`);
  if (!FAMILIES[set.family]) fail(`${set.id}: unknown family ${set.family}`);
  else if (!FAMILIES[set.family].subfamilies[set.subfamily]) fail(`${set.id}: unknown subfamily ${set.subfamily} in ${set.family}`);
  if (!set.name || !set.definition || !set.notation) fail(`${set.id}: missing name, definition or notation`);
  if (set.oeis !== undefined && !/^A\d{6}$/.test(set.oeis)) fail(`${set.id}: OEIS reference ${set.oeis} is not an A-number`);
  if (set.oeisNote && !set.oeis) fail(`${set.id}: a note on the OEIS entry without the entry`);
  if (!set.key && !set.derived) fail(`${set.id}: a set without a property needs a derived expression`);
  if (set.key && set.derived) fail(`${set.id}: has both a key and a derived expression`);

  for (let i = 1; i < set.terms.length; i++) {
    if (!(set.terms[i] > set.terms[i - 1])) {
      fail(`${set.id}: terms are not strictly increasing`);
      break;
    }
  }
}

/* ── density ── */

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

/* ── related ── */

for (const set of SETS) {
  for (const related of set.related) {
    if (!ids.has(related)) fail(`${set.id}: unknown related id ${related}`);
    if (related === set.id) fail(`${set.id}: relates to itself`);
  }
  for (const part of set.derived?.of ?? []) {
    const partId = typeof part === "string" ? part : part.set;
    if (!ids.has(partId)) fail(`${set.id}: derived from unknown set ${partId}`);
    if (typeof part !== "string" && !Number.isInteger(part.shift)) fail(`${set.id}: shift must be an integer`);
  }
}

/* ── properties ↔ sets ── */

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

  if (set.family !== property.family || set.subfamily !== property.subfamily) {
    fail(`${set.id}: ${set.family}/${set.subfamily} differs from property ${property.family}/${property.subfamily}`);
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
  // perfect numbers), so it must not omit a member inside the scanned range.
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

/* ── derived sets ── */

let derivedCount = 0;
for (const set of SETS.filter((candidate) => candidate.derived)) {
  derivedCount++;
  if (set.derived.op !== "intersection") { fail(`${set.id}: unsupported derived operation ${set.derived.op}`); continue; }

  const driver = driverOf(set);
  let members;
  let complete;

  if (driver) {
    // every member of the sparse component, tested against the whole expression;
    // a component with millions of terms (squares, triangulars) is scanned only
    // up to GENERATOR_CAP terms when the other components are costly (primality),
    // and then just the listed prefix is compared
    members = [];
    complete = true;
    let seen = 0;
    const cheap = set.derived.of.every((part) => {
      const id = typeof part === "string" ? part : part.set;
      return id === driver.id || (SET_BY_ID.get(id).key && PROPERTY_BY_KEY[SET_BY_ID.get(id).key].cost === FAST);
    });
    const cap = cheap ? Infinity : GENERATOR_CAP;
    for (const value of GENERATORS[driver.id]()) {
      if (++seen > cap) { complete = false; break; }
      const n = value + driver.shift;
      if (n > MAX) break;
      const inside = member(set.id, n);
      if (inside === null) { fail(`${set.id}: ${n} could not be decided`); continue; }
      if (inside) members.push(n);
    }
    members = [...new Set(members)].sort((a, b) => a - b);
  } else {
    const limit = Math.min(maxCountOf(set.id), DERIVED_SCAN_LIMIT);
    const values = table(set.id, limit);
    members = [];
    for (let n = 0; n <= limit; n++) if (values[n] === 1) members.push(n);
    complete = false;
  }

  const listed = set.terms;
  const expected = complete && members.length <= 40 ? members : members.slice(0, listed.length);
  if (JSON.stringify(expected) !== JSON.stringify(listed)) {
    fail(
      `${set.id}: terms differ from the derived set\n` +
      `    listed:   ${listed.join(", ")}\n` +
      `    computed: ${expected.join(", ")}`
    );
  }
}

/* ── relations ── */

function limitFor(ids) {
  return Math.min(RELATION_LIMIT, ...ids.map(maxCountOf));
}

function setOfExpression(expression, limit) {
  const arrays = expression.of.map((id) => table(id, limit));
  const out = new Uint8Array(limit + 1);
  for (let n = 0; n <= limit; n++) {
    const first = arrays[0][n];
    if (expression.op === "intersection") out[n] = arrays.every((a) => a[n] === 1) ? 1 : 0;
    else if (expression.op === "union") out[n] = arrays.some((a) => a[n] === 1) ? 1 : 0;
    else if (expression.op === "difference") out[n] = first === 1 && arrays.slice(1).every((a) => a[n] === 0) ? 1 : 0;
  }
  return out;
}

const VALID_TYPES = new Set(["subset", "equal", "disjoint", "map"]);
let relationChecks = 0;

for (const relation of RELATIONS) {
  const label = JSON.stringify({ ...relation, via: undefined }).slice(0, 110);
  if (!VALID_TYPES.has(relation.type)) { fail(`unknown relation type: ${label}`); continue; }
  relationChecks++;

  if (relation.type === "subset") {
    const limit = limitFor([relation.from, relation.to]);
    const a = table(relation.from, limit), b = table(relation.to, limit);
    const exceptions = new Set(relation.exceptions);
    const outside = [];
    for (let n = 0; n <= limit; n++) {
      if (a[n] === 1 && b[n] === 0) outside.push(n);
    }
    const unexpected = outside.filter((n) => !exceptions.has(n));
    if (unexpected.length) fail(`${relation.from} ⊄ ${relation.to}: ${unexpected.slice(0, 5).join(", ")} up to ${limit}`);
    for (const n of exceptions) {
      if (!outside.includes(n)) fail(`${relation.from} ⊆ ${relation.to}: the listed exception ${n} is not one`);
    }
  } else if (relation.type === "disjoint") {
    const limit = limitFor([relation.a, relation.b]);
    const a = table(relation.a, limit), b = table(relation.b, limit);
    const overlap = new Set(relation.overlap);
    const common = [];
    for (let n = 0; n <= limit; n++) if (a[n] === 1 && b[n] === 1) common.push(n);
    const unexpected = common.filter((n) => !overlap.has(n));
    if (unexpected.length) fail(`${relation.a} meets ${relation.b}: ${unexpected.slice(0, 5).join(", ")}`);
    for (const n of overlap) if (!common.includes(n)) fail(`${relation.a} ∩ ${relation.b}: the listed overlap ${n} is not common`);
  } else if (relation.type === "equal") {
    const limit = limitFor([relation.set, ...relation.as.of]);
    const a = table(relation.set, limit);
    const b = setOfExpression(relation.as, limit);
    for (let n = 0; n <= limit; n++) {
      if ((a[n] === 1) !== (b[n] === 1)) { fail(`${relation.set} differs from its expression at ${n}`); break; }
    }
  } else if (relation.type === "map") {
    const f = eval(relation.via.js); // data-only expression written in js/sets/relations.js
    const yLimit = limitFor([relation.from, relation.to]);
    const xLimit = Math.min(maxCountOf(relation.from), 2 * yLimit + 8);
    const from = table(relation.from, xLimit);
    const skip = new Set(relation.skip);
    const images = new Map();
    for (let x = 0; x <= xLimit; x++) {
      if (from[x] !== 1 || skip.has(x)) continue;
      const y = f(x);
      if (!Number.isSafeInteger(y)) continue;
      if (member(relation.to, y) === false) { fail(`${relation.from} → ${relation.to}: f(${x}) = ${y} is not in the target`); break; }
      if (images.has(y)) { fail(`${relation.from} → ${relation.to}: f(${x}) = f(${images.get(y)}) = ${y}`); break; }
      images.set(y, x);
    }
    const target = table(relation.to, yLimit);
    const missing = new Set(relation.missing);
    for (let y = 0; y <= yLimit; y++) {
      if (target[y] !== 1) continue;
      const hit = images.has(y);
      if (!hit && !missing.has(y)) { fail(`${relation.from} → ${relation.to}: ${y} has no preimage up to ${xLimit}`); break; }
      if (hit && missing.has(y)) { fail(`${relation.from} → ${relation.to}: ${y} is listed as missing but has a preimage`); break; }
    }
  }
}

let partitionChecks = 0;
for (const partition of PARTITIONS) {
  partitionChecks++;
  const wholeIsSet = !["naturals", "naturals0"].includes(partition.whole);
  const involved = [...partition.parts, ...(wholeIsSet ? [partition.whole] : [])];
  const limit = limitFor(involved);
  const tables = partition.parts.map((id) => table(id, limit));
  const whole = wholeIsSet ? table(partition.whole, limit) : null;
  const extra = new Set(partition.extra);
  const start = partition.whole === "naturals0" ? 0 : 1;
  for (let n = start; n <= limit; n++) {
    const inWhole = whole ? whole[n] === 1 : true;
    const hits = tables.filter((t) => t[n] === 1).length + (extra.has(n) ? 1 : 0);
    if (hits !== (inWhole ? 1 : 0)) {
      fail(`partition ${partition.id}: ${n} lies in ${hits} pieces${inWhole ? "" : " but not in the whole"}`);
      break;
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`);
  for (const problem of problems) console.error(" - " + problem);
  process.exit(1);
}

console.log(
  `OK: ${SETS.length} sets (${byKey.size} linked to properties, ${derivedCount} derived), ` +
  `${relationChecks} relations, ${partitionChecks} partitions.`
);
