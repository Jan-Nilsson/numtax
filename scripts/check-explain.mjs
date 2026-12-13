// The explanations of Classify (js/explain.js): every property has one, it
// is given for every member up to N, it is fast for large numbers, and the
// arithmetic it writes is right. Each chain "a = b = c" made only of numbers
// and the operations + − · / ! and powers is evaluated exactly (BigInt), and
// its parts must agree. Needs no dependencies.

import { PROPERTY_REGISTRY } from "../js/registry.js";
import { explain, EXPLAINED_KEYS } from "../js/explain.js";

const N = 20_000;
const SLOW_MS = 250;
const problems = [];
const fail = (message) => problems.length < 60 && problems.push(message);

/* ── exact evaluation of the arithmetic in a sentence ── */

const SUPERSCRIPTS = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };

function tokens(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === " ") { i++; continue; }
    if (/\d/.test(c)) {
      let j = i;
      while (j < text.length && /[\d,]/.test(text[j]) && !(text[j] === "," && !/\d/.test(text[j + 1] ?? ""))) j++;
      out.push({ number: BigInt(text.slice(i, j).replaceAll(",", "")) });
      i = j;
    } else if (c in SUPERSCRIPTS) {
      let j = i, e = "";
      while (j < text.length && text[j] in SUPERSCRIPTS) e += SUPERSCRIPTS[text[j++]];
      out.push({ power: BigInt(e) });
      i = j;
    } else if (c === "!" && text[i + 1] === "!") {
      out.push({ op: "!!" });
      i += 2;
    } else if ("+−·/()!".includes(c)) {
      out.push({ op: c });
      i++;
    } else {
      return null; // a letter, ⋯, ≡ …: not plain arithmetic
    }
  }
  return out;
}

function evaluate(text) {
  const list = tokens(text);
  if (!list || !list.length) return null;
  let i = 0;
  const peek = () => list[i];
  const fact = (k) => { let f = 1n; for (let j = 2n; j <= k; j++) f *= j; return f; };

  function atom() {
    const t = list[i++];
    let value;
    if (t?.number !== undefined) value = t.number;
    else if (t?.op === "(") { value = sum(); if (list[i++]?.op !== ")") throw new Error("paren"); }
    else throw new Error("atom");
    for (;;) {
      if (peek()?.power !== undefined) { const e = list[i++].power; if (e > 200n) throw new Error("big"); value = value ** e; }
      else if (peek()?.op === "!") { i++; if (value > 40n) throw new Error("big"); value = fact(value); }
      else if (peek()?.op === "!!") { i++; if (value > 80n) throw new Error("big"); let f = 1n; for (let j = value; j > 1n; j -= 2n) f *= j; value = f; }
      else return value;
    }
  }
  function product() {
    let value = atom();
    while (peek()?.op === "·" || peek()?.op === "/") {
      const op = list[i++].op, right = atom();
      if (op === "·") value *= right;
      else { if (right === 0n || value % right !== 0n) throw new Error("inexact"); value /= right; }
    }
    return value;
  }
  function sum() {
    let value = product();
    while (peek()?.op === "+" || peek()?.op === "−") {
      const op = list[i++].op, right = product();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }
  try {
    const value = sum();
    return i === list.length ? value : null;
  } catch {
    return null;
  }
}

function checkArithmetic(key, n, sentence) {
  const clauses = sentence.replace(/\.$/, "").split(/: |; |, and | and |, (?=[^\d])|, which /);
  for (const clause of clauses) {
    const parts = clause.split(" = ");
    if (parts.length < 2) continue;
    let previous = null;
    for (const part of parts) {
      const value = evaluate(part.trim());
      if (value === null) { previous = null; continue; }
      if (previous !== null) checked++;
      if (previous !== null && value !== previous) {
        fail(`${key}(${n}): "${clause}" is false`);
        return;
      }
      previous = value;
    }
  }
}

/* ── coverage, members and speed ── */

const keys = PROPERTY_REGISTRY.map((p) => p.key);
for (const key of keys) if (!EXPLAINED_KEYS.includes(key)) fail(`${key}: no explanation in js/explain.js`);
for (const key of EXPLAINED_KEYS) if (!keys.includes(key)) fail(`js/explain.js: ${key} is not a property`);

let sentences = 0;
let checked = 0;
for (const property of PROPERTY_REGISTRY) {
  for (let n = 1; n <= N; n++) {
    let member;
    try { member = property.predicate(n); } catch { continue; }
    if (!member) continue;
    const sentence = explain(property.key, n);
    if (!sentence) { fail(`${property.key}(${n}): no explanation`); continue; }
    sentences++;
    checkArithmetic(property.key, n, sentence);
  }
}

// Large members: near 2^53 the explanations must stay quick.
const LARGE = [
  9007199254740881, 9007199254740847, 4398042316799, 8589869056, 2305843008139952128 / 2 ** 10,
  9007199254740992 - 1, 6189700196426901, 4052555153018976, 2251799813685248, 8209004521300000,
  1853020188851841, 999999999999999, 9007199254740000, 7999999999999999, 1125899906842624,
].filter(Number.isSafeInteger);

for (const n of LARGE) {
  for (const property of PROPERTY_REGISTRY) {
    let member;
    try { member = property.predicate(n); } catch { continue; }
    if (!member) continue;
    const start = performance.now();
    const sentence = explain(property.key, n);
    const ms = performance.now() - start;
    if (ms > SLOW_MS) fail(`${property.key}(${n}): explanation took ${Math.round(ms)} ms`);
    if (sentence) checkArithmetic(property.key, n, sentence);
  }
}

if (problems.length) {
  console.error(`check-explain: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`OK explain: ${sentences.toLocaleString("en-US")} explanations for the members up to ${N.toLocaleString("en-US")}, ${checked.toLocaleString("en-US")} equalities evaluated`);
