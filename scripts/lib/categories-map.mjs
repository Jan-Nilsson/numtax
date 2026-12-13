/*
 * Numtax — layout of the map of the category of sets
 *
 * A layered drawing of the Hasse diagram of 𝐒⁺, read from left to right: an
 * arrow A → B (A ⊆ B, nothing established in between) always points right.
 *
 *   columns  the height of a set: the length of the longest chain of
 *            established inclusions below it. A first column holds the sets
 *            with no established inclusion to or from any other set.
 *   lanes    one horizontal lane per family of js/families.js.
 *
 * Inside a lane and a column the sets are ordered by the barycentre heuristic
 * (sweeps left to right and back, keeping the order with the fewest edge
 * crossings) and then placed by isotonic regression, so that each set sits as
 * close as possible to the mean height of its neighbours without overlapping.
 *
 * Deterministic: the same data always gives the same drawing.
 */

import { FAMILY_ORDER, FAMILIES } from "../../js/families.js";
import { SETS } from "../../js/sets/registry.js";

export const MAP_GEOMETRY = {
  nodeWidth: 204,
  nodeHeight: 28,
  rowPitch: 38,
  columnGap: 120,
  subGap: 14,
  margin: 28,
  headerHeight: 40,
  lanePadTop: 34,
  lanePadBottom: 14,
  laneGap: 10,
};

const SWEEPS = 16;
const PLACEMENT_PASSES = 24;

/**
 * ids     the set ids (objects)
 * covers  [a, b] pairs: a ⊂ b with nothing established in between
 */
export function layoutMap(ids, covers) {
  const G = MAP_GEOMETRY;
  const SET = new Map(SETS.map((s) => [s.id, s]));
  const catalogue = new Map(SETS.map((s, i) => [s.id, i]));

  const below = new Map(ids.map((id) => [id, []]));
  const above = new Map(ids.map((id) => [id, []]));
  for (const [a, b] of covers) { above.get(a).push(b); below.get(b).push(a); }

  const height = new Map();
  const heightOf = (v) => {
    if (height.has(v)) return height.get(v);
    let h = 0;
    for (const a of below.get(v)) h = Math.max(h, heightOf(a) + 1);
    height.set(v, h);
    return h;
  };
  ids.forEach(heightOf);
  const isolated = (v) => !below.get(v).length && !above.get(v).length;
  const column = new Map(ids.map((v) => [v, isolated(v) ? 0 : 1 + height.get(v)]));
  const columnCount = 1 + Math.max(...ids.map((v) => column.get(v)));

  /* Lanes and cells, first in catalogue order (subfamily, then position). */
  const lanes = FAMILY_ORDER.filter((f) => ids.some((v) => SET.get(v).family === f));
  const subOrder = (v) => Object.keys(FAMILIES[SET.get(v).family].subfamilies).indexOf(SET.get(v).subfamily);
  const cells = lanes.map(() => Array.from({ length: columnCount }, () => []));
  const sorted = [...ids].sort((p, q) => subOrder(p) - subOrder(q) || catalogue.get(p) - catalogue.get(q));
  for (const v of sorted) cells[lanes.indexOf(SET.get(v).family)][column.get(v)].push(v);

  /* Geometry of lanes and columns. */
  const laneRows = cells.map((row) =>
    Math.max(1, Math.ceil(row[0].length / 2), ...row.slice(1).map((cell) => cell.length)));
  const laneBoxes = [];
  let y = G.margin + G.headerHeight;
  lanes.forEach((family, l) => {
    const h = G.lanePadTop + (laneRows[l] - 1) * G.rowPitch + G.nodeHeight + G.lanePadBottom;
    laneBoxes.push({ family, y, height: h });
    y += h + G.laneGap;
  });
  const totalHeight = y - G.laneGap + G.margin;

  const columns = [];
  let x = G.margin;
  for (let c = 0; c < columnCount; c++) {
    const width = c === 0 ? 2 * G.nodeWidth + G.subGap : G.nodeWidth;
    columns.push({ x, width, level: c - 1 });
    x += width + G.columnGap;
  }
  const totalWidth = x - G.columnGap + G.margin;

  const laneTop = (l) => laneBoxes[l].y + G.lanePadTop;
  const laneLast = (l) => laneTop(l) + (laneRows[l] - 1) * G.rowPitch;

  /* Vertical positions (top of each box). */
  const yOf = new Map();
  const stack = (l, c) => cells[l][c].forEach((v, i) => yOf.set(v, laneTop(l) + i * G.rowPitch));
  lanes.forEach((_, l) => {
    cells[l][0].forEach((v, i) => yOf.set(v, laneTop(l) + Math.floor(i / 2) * G.rowPitch));
    for (let c = 1; c < columnCount; c++) stack(l, c);
  });

  const mean = (list) => list.reduce((s, v) => s + yOf.get(v), 0) / list.length;
  function sortColumn(c, neighbours) {
    lanes.forEach((_, l) => {
      const cell = cells[l][c];
      const key = new Map(cell.map((v) => [v, neighbours.get(v).length ? mean(neighbours.get(v)) : yOf.get(v)]));
      cell.sort((p, q) => key.get(p) - key.get(q));
      stack(l, c);
    });
  }

  /* Crossings of the straight segments right side → left side. */
  const xRight = (v) => columns[column.get(v)].x + G.nodeWidth;
  const xLeft = (v) => columns[column.get(v)].x;
  const mid = (v) => yOf.get(v) + G.nodeHeight / 2;
  function crossings() {
    const segs = covers.map(([a, b]) => [a, b, xRight(a), mid(a), xLeft(b), mid(b)]);
    let count = 0;
    for (let i = 0; i < segs.length; i++)
      for (let j = i + 1; j < segs.length; j++) {
        const [a1, b1, x1, y1, x2, y2] = segs[i];
        const [a2, b2, x3, y3, x4, y4] = segs[j];
        if (a1 === a2 || a1 === b2 || b1 === a2 || b1 === b2) continue;
        const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
        if (!d) continue;
        const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
        const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
        if (t > 0 && t < 1 && u > 0 && u < 1) count++;
      }
    return count;
  }

  /* Ordering: barycentre sweeps, keeping the best order seen. */
  const snapshot = () => cells.map((row) => row.map((cell) => [...cell]));
  let best = { crossings: crossings(), cells: snapshot() };
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    for (let c = 2; c < columnCount; c++) sortColumn(c, below);
    for (let c = columnCount - 2; c >= 1; c--) sortColumn(c, above);
    const now = crossings();
    if (now < best.crossings) best = { crossings: now, cells: snapshot() };
  }
  best.cells.forEach((row, l) => row.forEach((cell, c) => { cells[l][c] = cell; if (c) stack(l, c); }));

  /* Placement: isotonic regression with spacing, towards the neighbours' mean. */
  const neighbours = new Map(ids.map((v) => [v, [...below.get(v), ...above.get(v)]]));
  function place(l, c) {
    const cell = cells[l][c];
    const n = cell.length;
    if (!n) return;
    const lo = laneTop(l), hi = laneLast(l) - (n - 1) * G.rowPitch;
    const target = cell.map((v, i) => {
      const nb = neighbours.get(v);
      const wanted = nb.length ? mean(nb) : yOf.get(v);
      return wanted - i * G.rowPitch;
    });
    // Pool adjacent violators: the closest non-decreasing sequence.
    const blocks = [];
    target.forEach((t) => {
      blocks.push({ sum: t, count: 1 });
      while (blocks.length > 1) {
        const last = blocks[blocks.length - 1], prev = blocks[blocks.length - 2];
        if (prev.sum / prev.count <= last.sum / last.count) break;
        prev.sum += last.sum; prev.count += last.count; blocks.pop();
      }
    });
    let i = 0;
    for (const block of blocks) {
      const z = Math.min(hi, Math.max(lo, block.sum / block.count));
      for (let k = 0; k < block.count; k++, i++) yOf.set(cell[i], z + i * G.rowPitch);
    }
  }
  for (let pass = 0; pass < PLACEMENT_PASSES; pass++) {
    const order = pass % 2 ? [...columns.keys()].slice(1).reverse() : [...columns.keys()].slice(1);
    for (const c of order) lanes.forEach((_, l) => place(l, c));
  }

  const nodes = {};
  for (const v of ids) {
    const c = column.get(v);
    const sub = c === 0 ? cells[lanes.indexOf(SET.get(v).family)][0].indexOf(v) % 2 : 0;
    nodes[v] = [columns[c].x + sub * (G.nodeWidth + G.subGap), Math.round(yOf.get(v))];
  }

  return {
    width: totalWidth,
    height: totalHeight,
    geometry: G,
    columns,
    lanes: laneBoxes,
    nodes,
    crossings: crossings(),
  };
}

/** Problems with a layout (empty when it is sound). */
export function checkLayout(map, ids, covers, familyOf) {
  const problems = [];
  const G = map.geometry;
  for (const id of ids) if (!map.nodes[id]) problems.push(`${id} has no position`);
  const boxes = ids.map((id) => [id, ...map.nodes[id]]);
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, x1, y1] = boxes[i], [b, x2, y2] = boxes[j];
      const apart = x1 + G.nodeWidth + 4 <= x2 || x2 + G.nodeWidth + 4 <= x1 || y1 + G.nodeHeight + 4 <= y2 || y2 + G.nodeHeight + 4 <= y1;
      if (!apart) problems.push(`${a} overlaps ${b}`);
    }
  for (const [a, b] of covers)
    if (map.nodes[a][0] + G.nodeWidth >= map.nodes[b][0]) problems.push(`arrow ${a} → ${b} does not point right`);
  for (const id of ids) {
    const lane = map.lanes.find((l) => l.family === familyOf(id));
    const [, y] = map.nodes[id];
    if (!lane || y < lane.y || y + G.nodeHeight > lane.y + lane.height) problems.push(`${id} is outside its lane`);
  }
  return problems;
}
