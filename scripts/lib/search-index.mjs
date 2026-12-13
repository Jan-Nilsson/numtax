// The index of the site-wide search (js/interface/search.js), built from the
// registries. Shared by build-pages.mjs, which writes it, and
// check-pages.mjs, which checks that it is up to date. Dependency-free.

import path from "node:path";
import { pathToFileURL } from "node:url";
import { root } from "./pages.mjs";

export const SEARCH_INDEX = "js/generated/search-index.json";

const load = (file) => import(pathToFileURL(path.join(root, file)).href);

const PAGES = [
  ["Classify", "index.html", "Classify an integer: every property it has, its factorization, divisors and neighbouring primes."],
  ["Visualizations", "views.html", "Every property as a picture: polar plot, number line, square spiral, gaps, density, residues."],
  ["Sets", "sets.html", "The catalogue of sets of integers: definitions, members, densities, relations."],
  ["Proofs", "proofs.html", "Statements about the cardinality and density of the sets, with proofs, citations and open problems."],
  ["Methods", "methods.html", "The algorithm behind every property, its cost and its source code."],
  ["About", "about.html", "What Numtax is and how it is made."],
  ["Contribute", "contribute.html", "How to report a problem or propose a set, a proof or an algorithm."],
  ["Categories", "categories.html", "Category theory and the sets of Numtax."],
];

const clip = (text, length = 280) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);

export async function buildSearchIndex() {
  const { SETS } = await load("js/sets/registry.js");
  const { PROOFS, STATUSES } = await load("js/proofs/registry.js");
  const { PROPERTY_REGISTRY } = await load("js/registry.js");
  const { ALGORITHMS } = await load("js/methods/registry.js");

  const entries = [];

  for (const [title, url, text] of PAGES) entries.push({ k: "page", t: title, u: url, s: "Page", x: text });

  for (const set of SETS) {
    entries.push({
      k: "set",
      t: set.name,
      u: `sets/${set.id}/`,
      s: `${set.familyLabel} · ${set.subfamilyLabel}`,
      x: clip([set.definition, ...(set.keywords ?? [])].join(" · ")),
      n: (set.terms ?? []).slice(0, 12).join(" "),
    });
  }

  for (const proof of PROOFS) {
    entries.push({
      k: "proof",
      t: proof.title,
      u: `proofs/${proof.id}/`,
      s: `${STATUSES[proof.status]?.label ?? proof.status} · ${proof.familyLabel}`,
      x: clip(`${proof.summary ?? ""} ${proof.property ?? ""} ${(proof.references ?? []).map((r) => r.cite).join(" ")}`),
    });
  }

  for (const property of PROPERTY_REGISTRY) {
    entries.push({
      k: "algorithm",
      t: property.label,
      u: `methods.html#${property.key}`,
      s: `Algorithm · ${property.key}`,
      x: clip(ALGORITHMS[property.key]?.how ?? ""),
    });
  }

  return `${JSON.stringify(entries)}\n`;
}
