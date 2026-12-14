/*
 * Numtax — Categories: the map
 *
 * Draws the layout computed by scripts/check-categories.mjs (data.map): every
 * set of the catalogue, in one lane per family, with an arrow for each edge of
 * the Hasse diagram of 𝐒⁺ (A → B: A ⊆ B is established and no catalogued set
 * is known to lie strictly between them) and, on request, the
 * correspondences between sets.
 *
 * Drag to move; zoom with the buttons, a pinch, Ctrl + wheel or the keyboard;
 * select a set to light up everything comparable with it. Far out, names are
 * hidden and only the busiest sets are labelled, as on a road map.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_SCALE = 2.2;
const SLACK = 40;
const FAR_SCALE = 0.55;
const LANDMARKS = 8;
const STEP = 1.3;

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) if (value !== undefined && value !== null) node.setAttribute(key, value);
  return node;
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity))
    if (child !== null && child !== undefined && child !== false)
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
  return node;
}

export function initMap(root, { data, SET, FAMILIES, FAMILY_ORDER, RELATIONS, typeset, onExplore }) {
  const stage = root.querySelector(".cat-map-stage");
  const M = data.map;
  if (!M) {
    stage.replaceChildren(el("p", { class: "cat-map-loading" }, "The map could not be drawn."));
    return null;
  }
  const G = M.geometry, W = G.nodeWidth, H = G.nodeHeight;
  const ids = data.sets;
  const index = new Map(ids.map((id, i) => [id, i]));
  const covers = data.hasse.covers.map(([a, b]) => [data.hasse.classes[a][0], data.hasse.classes[b][0]]);
  const maps = RELATIONS.filter((r) => r.type === "map");
  const name = (id) => SET.get(id)?.name ?? id;
  const family = (id) => SET.get(id)?.family;
  const statusOf = (a, b) => data.status[index.get(a)][index.get(b)];
  const established = (a, b) => a !== b && "TC".includes(statusOf(a, b));
  const levelOf = (id) => M.columns.find((c) => M.nodes[id][0] >= c.x && M.nodes[id][0] < c.x + c.width)?.level ?? -1;

  // Landmarks: the sets with the most arrows coming in, the hubs of the map.
  const arrowsIn = new Map(ids.map((id) => [id, 0]));
  for (const [, b] of covers) arrowsIn.set(b, arrowsIn.get(b) + 1);
  const landmarkOrder = [...ids].filter((id) => arrowsIn.get(id) > 1)
    .sort((p, q) => arrowsIn.get(q) - arrowsIn.get(p)).slice(0, 2 * LANDMARKS);

  /* ── drawing ── */
  const svg = svgEl("svg", { class: "cat-map-svg", "aria-hidden": "true", focusable: "false" });
  const defs = svgEl("defs");
  for (const [id, cls] of [["cat-arrow", ""], ["cat-arrow-on", " is-on"], ["cat-arrow-map", " is-map"]]) {
    const marker = svgEl("marker", {
      id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 8, markerHeight: 8,
      markerUnits: "userSpaceOnUse", orient: "auto",
    });
    marker.append(svgEl("path", { class: `cat-arrowhead${cls}`, d: "M0,1.5 L9,5 L0,8.5 z" }));
    defs.append(marker);
  }
  const world = svgEl("g", { class: "cat-map-world" });

  for (const lane of M.lanes)
    world.append(svgEl("rect", { class: `cat-mlane fam-${lane.family}`, x: 6, y: lane.y, width: M.width - 12, height: lane.height, rx: 14 }));
  for (const column of M.columns.slice(1))
    world.append(svgEl("line", { class: "cat-mcolumn", x1: column.x - G.columnGap / 2, x2: column.x - G.columnGap / 2, y1: G.margin, y2: M.height - G.margin }));

  function curve(a, b) {
    const [x1, y1] = M.nodes[a], [x2, y2] = M.nodes[b];
    const sx = x1 + W, sy = y1 + H / 2, ex = x2 - 2, ey = y2 + H / 2;
    const dx = Math.max(36, (ex - sx) * 0.5);
    return `M${sx},${sy} C${sx + dx},${sy} ${ex - dx},${ey} ${ex},${ey}`;
  }
  function arc(a, b, da = 0, db = 0) {
    const [x1, y1] = M.nodes[a], [x2, y2] = M.nodes[b];
    const ay = y1 + H / 2 + da, by = y2 + H / 2 + db;
    if (Math.abs(x1 - x2) < W) {
      // Same column: a loop out to the right.
      const sx = x1 + W, ex = x2 + W + 2, bulge = 48 + Math.abs(by - ay) * 0.18;
      return `M${sx},${ay} C${sx + bulge},${ay} ${ex + bulge},${by} ${ex},${by}`;
    }
    const right = x2 > x1;
    const sx = right ? x1 + W : x1, ex = right ? x2 - 2 : x2 + W + 2;
    const dx = (ex - sx) * 0.5, lift = -Math.min(70, 16 + Math.abs(ex - sx) * 0.1);
    return `M${sx},${ay} C${sx + dx},${ay + lift} ${ex - dx},${by + lift} ${ex},${by}`;
  }

  const edgeLayer = svgEl("g", { class: "cat-medges" });
  const edgeEls = covers.map(([a, b]) => {
    const path = svgEl("path", {
      class: `cat-medge${statusOf(a, b) === "C" ? " is-cited" : ""}`,
      d: curve(a, b), "marker-end": "url(#cat-arrow)",
    });
    path.dataset.from = a;
    path.dataset.to = b;
    edgeLayer.append(path);
    return path;
  });

  const mapLayer = svgEl("g", { class: "cat-mmaps is-hidden" });
  // Several maps leaving (or reaching) one set start (or end) at spread heights.
  const spread = (list, key) => {
    const offsets = new Map();
    const groups = new Map();
    for (const m of list) { if (!groups.has(m[key])) groups.set(m[key], []); groups.get(m[key]).push(m); }
    for (const group of groups.values()) {
      const step = group.length > 1 ? Math.min(4, (H - 10) / (group.length - 1)) : 0;
      group.forEach((m, i) => offsets.set(m, (i - (group.length - 1) / 2) * step));
    }
    return offsets;
  };
  const fromOffset = spread(maps, "from"), toOffset = spread(maps, "to");
  const mapEls = maps.map((m) => {
    const path = svgEl("path", {
      class: "cat-mmap", d: arc(m.from, m.to, fromOffset.get(m), toOffset.get(m)), "marker-end": "url(#cat-arrow-map)",
    });
    path.dataset.from = m.from;
    path.dataset.to = m.to;
    mapLayer.append(path);
    return path;
  });

  const nodeLayer = svgEl("g", { class: "cat-mnodes" });
  const nodeEls = new Map();
  for (const id of ids) {
    const [x, y] = M.nodes[id];
    const g = svgEl("g", {
      class: `cat-mnode fam-${family(id)}`,
      transform: `translate(${x} ${y})`,
    });
    g.dataset.id = id;
    const title = svgEl("title");
    title.textContent = name(id);
    const label = svgEl("text", { class: "cat-mnode-label", x: 25, y: H / 2 });
    label.textContent = name(id);
    const far = svgEl("text", { class: "cat-mnode-far", x: W / 2, y: -6 });
    far.textContent = name(id);
    g.append(
      title,
      svgEl("rect", { class: "cat-mnode-box", width: W, height: H, rx: 6 }),
      svgEl("circle", { class: "cat-mnode-dot", cx: 13, cy: H / 2, r: 4.5 }),
      label,
      far,
    );
    nodeLayer.append(g);
    nodeEls.set(id, g);
  }
  world.append(edgeLayer, mapLayer, nodeLayer);
  svg.append(defs, world);

  /* Sticky labels: lanes on the left edge, columns along the top. */
  const overlay = el("div", { class: "cat-map-overlay", "aria-hidden": "true" });
  const laneLabels = M.lanes.map((lane) =>
    el("div", { class: `cat-map-lanelabel fam-${lane.family}` }, el("span", { class: "cat-map-dot" }), FAMILIES[lane.family].label));
  const columnText = (column, short) =>
    column.level < 0 ? (short ? "None" : "No arrows") : short ? `H${column.level}` : `Height ${column.level}`;
  const columnLabels = M.columns.map((column) => el("div", { class: "cat-map-collabel" }, columnText(column, false)));
  let shortColumns = false;
  overlay.append(...laneLabels, ...columnLabels);

  const hint = el("p", { class: "cat-map-hint", "aria-live": "polite" });
  const panel = el("aside", { class: "cat-map-panel", "aria-label": "Selected set" });
  panel.hidden = true;
  stage.replaceChildren(svg, overlay, hint, panel);

  /* ── view ── */
  const view = { k: 1, x: 0, y: 0 };
  let pristine = true;
  let frame = 0, animation = 0, momentum = 0;
  let destination = null; // where the running animation is going
  const size = () => ({ w: stage.clientWidth || 960, h: stage.clientHeight || 600 });
  const zoomOutButton = root.querySelector('[data-zoom="out"]');
  const zoomInButton = root.querySelector('[data-zoom="in"]');

  /* The part of the stage that the side panel leaves visible. */
  function room() {
    const { w, h } = size();
    if (panel.hidden) return { w, h };
    return w > 700
      ? { w: Math.max(240, w - panel.offsetWidth - 24), h }
      : { w, h: Math.max(160, h - panel.offsetHeight - 8) };
  }
  /* Never smaller than the whole map in the stage. */
  const minScale = () => {
    const { w, h } = size();
    return Math.min(MAX_SCALE, Math.min(w / M.width, h / M.height) * 0.97);
  };
  /* The view brought inside its bounds: along an axis where the map fits in
     the visible area it stays centred; where it is larger, it moves only
     until its edge reaches the edge of the area (plus a small margin). */
  function bounded({ k, x, y }) {
    const r = room();
    const scale = clamp(k, minScale(), MAX_SCALE);
    const axis = (pos, extent, space) =>
      extent <= space ? (space - extent) / 2 : clamp(pos, space - extent - SLACK, SLACK);
    return { k: scale, x: axis(x, M.width * scale, r.w), y: axis(y, M.height * scale, r.h) };
  }
  function setView(next) {
    Object.assign(view, bounded(next));
    schedule();
  }
  function stopMotion() {
    window.cancelAnimationFrame?.(animation);
    window.cancelAnimationFrame?.(momentum);
    animation = momentum = 0;
    destination = null;
  }
  function updateButtons() {
    if (zoomOutButton) zoomOutButton.disabled = view.k <= minScale() * 1.002;
    if (zoomInButton) zoomInButton.disabled = view.k >= MAX_SCALE * 0.998;
  }
  function apply() {
    world.setAttribute("transform", `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`);
    const far = view.k < FAR_SCALE;
    svg.classList.toggle("is-far", far);
    svg.style.setProperty("--inv", (1 / view.k).toFixed(4));
    if (far) placeFarLabels();
    placeOverlay();
    updateButtons();
  }
  /* Far out, label the selected set and then the busiest ones, skipping any
     name that would overlap one already shown. */
  function placeFarLabels() {
    const shown = [];
    const order = selected ? [selected, ...landmarkOrder.filter((id) => id !== selected)] : landmarkOrder;
    for (const id of order) {
      const [x, y] = M.nodes[id];
      const cx = view.x + (x + W / 2) * view.k, base = view.y + (y - 6) * view.k;
      const half = name(id).length * 3.6 + 6;
      const box = [cx - half, base - 14, cx + half, base + 3];
      const free = id === selected || !shown.some((o) => box[0] < o[2] && o[0] < box[2] && box[1] < o[3] && o[1] < box[3]);
      nodeEls.get(id).classList.toggle("show-far", free && (id === selected || shown.length < LANDMARKS));
      if (free) shown.push(box);
    }
  }
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; apply(); });
  }
  function placeOverlay() {
    const { w, h } = size(), top = 30;
    M.lanes.forEach((lane, i) => {
      const y0 = view.y + lane.y * view.k, y1 = view.y + (lane.y + lane.height) * view.k;
      laneLabels[i].hidden = y1 < top + 24 || y0 > h - 12;
      const x = Math.max(10, view.x + 14 * view.k + 10);
      laneLabels[i].style.transform = `translate(${Math.round(x)}px, ${Math.round(clamp(y0 + 8, top, y1 - 28))}px)`;
    });
    const short = (G.nodeWidth + G.columnGap) * view.k < 96;
    if (short !== shortColumns) {
      shortColumns = short;
      M.columns.forEach((column, i) => { columnLabels[i].textContent = columnText(column, short); });
    }
    M.columns.forEach((column, i) => {
      const cx = view.x + (column.x + column.width / 2) * view.k;
      columnLabels[i].hidden = cx < 30 || cx > w - 30;
      columnLabels[i].style.transform = `translate(${Math.round(cx)}px, 7px) translateX(-50%)`;
    });
  }
  function fitView() {
    const { w, h } = size();
    const k = minScale();
    return bounded({ k, x: (w - M.width * k) / 2, y: (h - M.height * k) / 2 });
  }
  const reducedMotion = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  function animateTo(goal) {
    stopMotion();
    const target = bounded(goal);
    const finish = () => { destination = null; Object.assign(view, target); apply(); };
    if (reducedMotion()) return finish();
    // Time is measured on the clock of the animation frames alone: their
    // timestamps can be earlier than performance.now() in the same frame.
    const from = { ...view }, duration = 300;
    let start = null;
    const step = (now) => {
      if (start === null) start = now;
      const t = Math.min(1, Math.max(0, (now - start) / duration)), e = 1 - (1 - t) ** 3;
      view.k = from.k * (target.k / from.k) ** e;
      view.x = from.x + (target.x - from.x) * e;
      view.y = from.y + (target.y - from.y) * e;
      apply();
      if (t < 1) animation = requestAnimationFrame(step); else finish();
    };
    destination = target;
    animation = requestAnimationFrame(step);
  }
  function zoomAt(px, py, factor, animate = false) {
    const k = clamp(view.k * factor, minScale(), MAX_SCALE), f = k / view.k;
    const target = { k, x: px - (px - view.x) * f, y: py - (py - view.y) * f };
    pristine = false;
    if (animate) animateTo(target);
    else { stopMotion(); setView(target); }
  }
  /* The buttons and keys zoom around the selected set when it is in view,
     otherwise around the centre of the visible area. A step taken while the
     previous one is still moving starts from where that one is going, so
     quick clicks add up. */
  function zoomCentre(factor) {
    const r = room(), from = destination ?? view;
    let px = r.w / 2, py = r.h / 2;
    if (selected) {
      const [x, y] = M.nodes[selected];
      const sx = from.x + (x + W / 2) * from.k, sy = from.y + (y + H / 2) * from.k;
      if (sx >= 0 && sx <= r.w && sy >= 0 && sy <= r.h) { px = sx; py = sy; }
    }
    const k = clamp(from.k * factor, minScale(), MAX_SCALE), f = k / from.k;
    pristine = false;
    animateTo({ k, x: px - (px - from.x) * f, y: py - (py - from.y) * f });
  }
  function centreOn(id, readable = 0.95) {
    const r = room();
    const k = Math.max(view.k, readable);
    const [x, y] = M.nodes[id];
    pristine = false;
    animateTo({ k, x: r.w / 2 - (x + W / 2) * k, y: r.h / 2 - (y + H / 2) * k });
  }
  /* Keep the selected set out from under the panel. */
  function reveal(id) {
    const r = room(), [x, y] = M.nodes[id];
    const left = view.x + x * view.k, top = view.y + y * view.k;
    const right = left + W * view.k, bottom = top + H * view.k;
    if (left < 0 || top < 0 || right > r.w - 8 || bottom > r.h - 8) centreOn(id, view.k);
    else animateTo(view);
  }

  /* ── selection ── */
  let selected = null, shownFamily = null;

  function select(id, { centre = false } = {}) {
    selected = id;
    shownFamily = null;
    const up = new Set(ids.filter((b) => established(id, b)));
    const down = new Set(ids.filter((a) => established(a, id)));
    svg.classList.add("has-selection");
    svg.classList.remove("has-family");
    for (const [v, g] of nodeEls) {
      g.classList.toggle("is-selected", v === id);
      g.classList.toggle("is-up", up.has(v));
      g.classList.toggle("is-down", down.has(v));
      g.classList.remove("is-family");
    }
    for (const path of edgeEls) {
      const a = path.dataset.from, b = path.dataset.to;
      const on = ((a === id || up.has(a)) && up.has(b)) || (down.has(a) && (b === id || down.has(b)));
      path.classList.toggle("is-on", on);
      path.classList.remove("is-family");
      path.setAttribute("marker-end", on ? "url(#cat-arrow-on)" : "url(#cat-arrow)");
    }
    for (const path of mapEls) path.classList.toggle("is-on", path.dataset.from === id || path.dataset.to === id);
    renderPanel(id, up, down);
    updateLegend();
    if (centre) centreOn(id); else reveal(id);
  }

  function clearSelection() {
    selected = null;
    svg.classList.remove("has-selection");
    for (const g of nodeEls.values()) g.classList.remove("is-selected", "is-up", "is-down");
    for (const path of edgeEls) { path.classList.remove("is-on"); path.setAttribute("marker-end", "url(#cat-arrow)"); }
    for (const path of mapEls) path.classList.remove("is-on");
    panel.hidden = true;
    animateTo(view);
  }

  function showFamily(key) {
    if (selected) clearSelection();
    shownFamily = shownFamily === key ? null : key;
    svg.classList.toggle("has-family", !!shownFamily);
    for (const [v, g] of nodeEls) g.classList.toggle("is-family", family(v) === shownFamily);
    for (const path of edgeEls)
      path.classList.toggle("is-family", !!shownFamily && (family(path.dataset.from) === shownFamily || family(path.dataset.to) === shownFamily));
    updateLegend();
  }

  /* ── side panel ── */
  const jump = (id) => el("button", { type: "button", class: `cat-map-jump fam-${family(id)}`, "data-id": id },
    el("span", { class: "cat-map-dot" }), name(id));

  function block(title, items, note) {
    if (!items.length) return null;
    return el("section", { class: "cat-map-panel-block" },
      el("h4", {}, title),
      note ? el("p", { class: "cat-map-panel-note" }, note) : null,
      el("ul", {}, items.map((item) => el("li", {}, item))));
  }

  function renderPanel(id, up, down) {
    const set = SET.get(id);
    const fam = FAMILIES[set.family];
    const out = covers.filter(([a]) => a === id).map(([, b]) => b);
    const into = covers.filter(([, b]) => b === id).map(([a]) => a);
    const byName = (list) => [...list].sort((p, q) => name(p).localeCompare(name(q)));
    const level = levelOf(id);
    const formula = (m) => el("span", { class: "cat-tex cat-map-formula", "data-tex": m.via.tex }, m.via.tex);
    const mapsFrom = maps.filter((m) => m.from === id).map((m) => [formula(m), " ", jump(m.to)]);
    const mapsInto = maps.filter((m) => m.to === id).map((m) => [jump(m.from), " ", formula(m)]);
    const joinNames = (list, sep) => list.map((p, k) => [k ? sep : "", jump(p)]);
    const structure = [
      ...data.products.filter((p) => p.set === id).map((p) => ["Intersection of ", joinNames(p.of, " and ")]),
      ...data.products.filter((p) => p.of.includes(id)).map((p) => ["Factor of ", jump(p.set)]),
      ...data.coproducts.filter((c) => c.set === id).map((c) => [c.partition ? "Split into " : "Union of ", joinNames(c.of, c.partition ? " ⊔ " : " ∪ ")]),
      ...data.coproducts.filter((c) => c.of.includes(id)).map((c) => [c.partition ? "Piece of a partition of " : "Part of the union ", jump(c.set)]),
      ...data.partitionsOfN.filter((p) => p.parts.includes(id)).map((p) => [
        `Piece of a partition of ${p.whole === "naturals0" ? "ℕ₀" : "ℕ"}: `, joinNames(p.parts, " ⊔ "), p.extra.length ? ` ⊔ {${p.extra.join(", ")}}` : "",
      ]),
    ];

    const close = el("button", { type: "button", class: "cat-map-close", "aria-label": "Clear the selection" }, "×");
    close.addEventListener("click", () => { clearSelection(); stage.focus({ preventScroll: true }); });
    const explore = el("button", { type: "button", class: "cat-map-action" }, "Show in the explorer");
    explore.addEventListener("click", () => onExplore?.(id));

    panel.replaceChildren(...[
      el("div", { class: "cat-map-panel-head" },
        el("p", { class: `cat-map-panel-family fam-${set.family}` }, el("span", { class: "cat-map-dot" }), `${fam.label} · ${fam.subfamilies[set.subfamily] ?? ""}`),
        close),
      el("h3", {}, set.name),
      set.definition ? el("p", { class: "cat-map-panel-def" }, set.definition) : null,
      el("p", { class: "cat-map-panel-counts" },
        `Contained in ${up.size} ${up.size === 1 ? "set" : "sets"} · contains ${down.size} · `,
        level < 0 ? "no arrows yet" : `height ${level}`),
      block("Arrows out", byName(out).map(jump), out.length ? "Smallest established supersets: everything else above follows by composition." : null),
      block("Arrows in", byName(into).map(jump)),
      block("Maps from this set", mapsFrom, "Each sends this set into the set shown."),
      block("Maps into this set", mapsInto),
      block("Structure", structure),
      el("div", { class: "cat-map-panel-actions" }, explore, el("a", { class: "cat-map-action", href: `sets/${id}/` }, "Set page")),
    ].filter(Boolean));
    panel.hidden = false;
    panel.scrollTop = 0;
    typeset?.(panel);
  }

  panel.addEventListener("click", (event) => {
    const button = event.target.closest(".cat-map-jump");
    if (button) select(button.dataset.id, { centre: true });
  });

  /* ── legend ── */
  const legend = root.querySelector(".cat-map-legend");
  const familyButtons = FAMILY_ORDER.filter((key) => M.lanes.some((l) => l.family === key)).map((key) => {
    const button = el("button", { type: "button", class: `cat-map-fam fam-${key}`, "aria-pressed": "false" },
      el("span", { class: "cat-map-dot" }), FAMILIES[key].label);
    button.addEventListener("click", () => showFamily(key));
    button.dataset.family = key;
    return button;
  });
  const key = (cls, text) => {
    const sample = svgEl("svg", { class: "cat-map-key", viewBox: "0 0 32 10", width: 32, height: 10, "aria-hidden": "true" });
    sample.append(svgEl("path", { class: cls, d: "M1,5 L31,5" }));
    return el("li", {}, sample, text);
  };
  legend?.replaceChildren(
    el("div", { class: "cat-map-families", role: "group", "aria-label": "Highlight a family" }, familyButtons),
    el("ul", { class: "cat-map-keys" },
      key("cat-medge", "Inclusion proved here"),
      key("cat-medge is-cited", "Inclusion that uses a theorem quoted from the literature"),
      key("cat-mmap", "Correspondence: a function between two sets")),
  );
  function updateLegend() {
    for (const button of familyButtons) button.setAttribute("aria-pressed", String(button.dataset.family === shownFamily));
  }

  /* ── controls ── */
  const findInput = root.querySelector(".cat-map-find");
  const findList = root.querySelector("datalist");
  const findStatus = root.querySelector(".cat-map-status");
  if (findList) findList.replaceChildren(...[...ids].sort((p, q) => name(p).localeCompare(name(q))).map((id) => el("option", { value: name(id) })));
  function find() {
    const query = findInput.value.trim().toLowerCase();
    if (!query) return;
    const hit = ids.find((v) => name(v).toLowerCase() === query)
      ?? ids.find((v) => name(v).toLowerCase().startsWith(query))
      ?? ids.find((v) => name(v).toLowerCase().includes(query));
    if (findStatus) findStatus.textContent = hit ? "" : "No set matches.";
    if (hit) select(hit, { centre: true });
  }
  // Enter searches; picking a name from the list selects it at once. (No
  // "change" handler: it would fire again when the field loses focus.)
  findInput?.addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); find(); } });
  findInput?.addEventListener("input", () => {
    if (findStatus) findStatus.textContent = "";
    const exact = ids.find((v) => name(v).toLowerCase() === findInput.value.trim().toLowerCase());
    if (exact && exact !== selected) select(exact, { centre: true });
  });

  const mapsToggle = root.querySelector(".cat-map-maps");
  mapsToggle?.addEventListener("change", () => mapLayer.classList.toggle("is-hidden", !mapsToggle.checked));

  root.querySelectorAll("[data-zoom]").forEach((button) => button.addEventListener("click", () => {
    const action = button.dataset.zoom;
    if (action === "in") zoomCentre(STEP);
    else if (action === "out") zoomCentre(1 / STEP);
    else { pristine = true; animateTo(fitView()); }
  }));

  let expanded = false;
  const expandButton = root.querySelector(".cat-map-expand");
  function setExpanded(on) {
    const { w, h } = size();
    const centre = { x: (w / 2 - view.x) / view.k, y: (h / 2 - view.y) / view.k };
    expanded = on;
    root.classList.toggle("is-expanded", on);
    document.documentElement.classList.toggle("cat-map-open", on);
    if (expandButton) {
      // The icon follows the state (CSS); the name says what a press will do.
      const label = on ? "Leave the full window" : "Expand the map to the whole window";
      expandButton.setAttribute("aria-label", label);
      expandButton.title = label;
    }
    requestAnimationFrame(() => {
      stopMotion();
      if (pristine) Object.assign(view, fitView());
      else {
        const { w: w2, h: h2 } = size();
        Object.assign(view, bounded({ k: view.k, x: w2 / 2 - centre.x * view.k, y: h2 / 2 - centre.y * view.k }));
      }
      apply();
      stage.focus({ preventScroll: true });
      if (on) flash("Scroll or pinch to zoom · drag to move · Escape to close");
    });
  }
  expandButton?.addEventListener("click", () => setExpanded(!expanded));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && expanded && !event.defaultPrevented) setExpanded(false);
  });

  /* ── hints ── */
  let hintTimer = 0;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
  function flash(text) {
    hint.textContent = text;
    hint.classList.add("is-visible");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => hint.classList.remove("is-visible"), 1600);
  }

  /* ── pointer: drag to pan, pinch to zoom, tap to select ── */
  const pointers = new Map();
  let gesture = null;

  /* A quick drag keeps the map gliding for a moment, slowing down and
     stopping at the edges. */
  const samples = [];
  function track(p) {
    const t = performance.now();
    samples.push({ t, x: p.x, y: p.y });
    while (samples.length > 2 && t - samples[0].t > 100) samples.shift();
  }
  function fling() {
    if (samples.length < 2 || reducedMotion()) return;
    const a = samples[0], b = samples[samples.length - 1], span = b.t - a.t;
    if (span <= 0 || performance.now() - b.t > 60) return;
    let vx = (b.x - a.x) / span, vy = (b.y - a.y) / span;
    const speed = Math.hypot(vx, vy);
    if (speed < 0.35) return;
    if (speed > 2.5) { vx *= 2.5 / speed; vy *= 2.5 / speed; }
    let last = null;
    const step = (now) => {
      const dt = last === null ? 16 : Math.min(40, Math.max(0, now - last));
      last = now;
      const want = { k: view.k, x: view.x + vx * dt, y: view.y + vy * dt };
      const got = bounded(want);
      if (Math.abs(got.x - want.x) > 0.5) vx = 0;
      if (Math.abs(got.y - want.y) > 0.5) vy = 0;
      Object.assign(view, got);
      apply();
      const decay = Math.exp(-dt / 300);
      vx *= decay;
      vy *= decay;
      momentum = Math.hypot(vx, vy) > 0.02 ? requestAnimationFrame(step) : 0;
    };
    momentum = requestAnimationFrame(step);
  }
  const local = (event) => {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest?.(".cat-map-panel")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    try { stage.setPointerCapture?.(event.pointerId); } catch { /* not capturable */ }
    stopMotion();
    samples.length = 0;
    pointers.set(event.pointerId, local(event));
    if (pointers.size === 1) {
      const p = local(event);
      gesture = {
        type: "pan", x0: p.x, y0: p.y, vx: view.x, vy: view.y, moved: false,
        node: event.target.closest?.(".cat-mnode")?.dataset.id ?? null,
      };
    } else if (pointers.size === 2) {
      const [p, q] = [...pointers.values()];
      gesture = {
        type: "pinch", moved: true, k: view.k, vx: view.x, vy: view.y,
        d: Math.hypot(p.x - q.x, p.y - q.y) || 1, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2,
      };
    }
  });
  stage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId) || !gesture) return;
    pointers.set(event.pointerId, local(event));
    if (gesture.type === "pan") {
      const p = pointers.get(event.pointerId);
      const dx = p.x - gesture.x0, dy = p.y - gesture.y0;
      if (!gesture.moved && Math.hypot(dx, dy) < 5) return;
      gesture.moved = true;
      pristine = false;
      stage.classList.add("is-dragging");
      track(p);
      setView({ k: view.k, x: gesture.vx + dx, y: gesture.vy + dy });
    } else if (pointers.size >= 2) {
      const [p, q] = [...pointers.values()];
      const d = Math.hypot(p.x - q.x, p.y - q.y) || 1, mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      const k = clamp(gesture.k * d / gesture.d, minScale(), MAX_SCALE), f = k / gesture.k;
      pristine = false;
      setView({ k, x: mx - (gesture.mx - gesture.vx) * f, y: my - (gesture.my - gesture.vy) * f });
    }
  });
  function release(event, cancelled) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    stage.classList.remove("is-dragging");
    if (gesture?.type === "pan" && gesture.moved && !cancelled && !pointers.size) fling();
    if (gesture?.type === "pan" && !gesture.moved && !cancelled) {
      if (gesture.node) select(gesture.node);
      else if (selected || shownFamily) { if (selected) clearSelection(); if (shownFamily) showFamily(shownFamily); }
    }
    if (pointers.size === 1) {
      const [p] = [...pointers.values()];
      gesture = { type: "pan", x0: p.x, y0: p.y, vx: view.x, vy: view.y, moved: true, node: null };
    } else if (!pointers.size) gesture = null;
  }
  stage.addEventListener("pointerup", (event) => release(event, false));
  stage.addEventListener("pointercancel", (event) => release(event, true));
  stage.addEventListener("dblclick", (event) => {
    if (event.target.closest?.(".cat-map-panel")) return;
    const p = local(event);
    zoomAt(p.x, p.y, 1.8, true);
  });
  // Safari reports trackpad pinches as gesture events, not as Ctrl + wheel.
  let gestureScale = 1;
  stage.addEventListener("gesturestart", (event) => { if (pointers.size < 2) { event.preventDefault(); gestureScale = 1; } });
  stage.addEventListener("gesturechange", (event) => {
    if (pointers.size >= 2) return;
    event.preventDefault();
    const p = local(event);
    zoomAt(p.x, p.y, event.scale / gestureScale);
    gestureScale = event.scale;
  });
  stage.addEventListener("wheel", (event) => {
    if (event.target.closest?.(".cat-map-panel")) return;
    // In the page, a plain wheel scrolls the page; in full window it zooms,
    // as on any map. A sideways scroll moves the map sideways.
    const pinch = event.ctrlKey || event.metaKey;
    if (!pinch && !expanded) { flash(`Hold ${isMac ? "⌘" : "Ctrl"} and scroll to zoom the map`); return; }
    event.preventDefault();
    stopMotion();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const dx = event.deltaX * unit, dy = event.deltaY * unit;
    if (!pinch && Math.abs(dx) > Math.abs(dy)) {
      pristine = false;
      setView({ k: view.k, x: view.x - dx, y: view.y });
      return;
    }
    // Trackpads send many small steps, a mouse wheel few large ones.
    const rate = Math.abs(dy) >= 40 ? 0.0022 : pinch ? 0.012 : 0.005;
    const p = local(event);
    zoomAt(p.x, p.y, Math.exp(-dy * rate));
  }, { passive: false });

  stage.addEventListener("keydown", (event) => {
    if (event.target !== stage) return;
    const pan = (dx, dy) => { stopMotion(); pristine = false; setView({ k: view.k, x: view.x + dx, y: view.y + dy }); };
    const handled = {
      ArrowLeft: () => pan(80, 0), ArrowRight: () => pan(-80, 0),
      ArrowUp: () => pan(0, 80), ArrowDown: () => pan(0, -80),
      "+": () => zoomCentre(STEP), "=": () => zoomCentre(STEP),
      "-": () => zoomCentre(1 / STEP), _: () => zoomCentre(1 / STEP),
      "0": () => { pristine = true; animateTo(fitView()); },
      Escape: () => {
        if (selected || shownFamily) { if (selected) clearSelection(); if (shownFamily) showFamily(shownFamily); }
        else if (expanded) setExpanded(false);
      },
    }[event.key];
    if (handled) { event.preventDefault(); handled(); }
  });

  /* Hover: light up the arrows of a set. */
  nodeLayer.addEventListener("pointerover", (event) => {
    const g = event.target.closest?.(".cat-mnode");
    if (!g) return;
    g.classList.add("is-hover");
    for (const path of edgeEls) if (path.dataset.from === g.dataset.id || path.dataset.to === g.dataset.id) path.classList.add("is-touch");
  });
  nodeLayer.addEventListener("pointerout", (event) => {
    const g = event.target.closest?.(".cat-mnode");
    if (!g || g.contains(event.relatedTarget)) return;
    g.classList.remove("is-hover");
    for (const path of edgeEls) path.classList.remove("is-touch");
  });

  /* Long names are shortened to fit their box once the fonts are in. */
  function fitLabels() {
    for (const g of nodeEls.values()) {
      const label = g.querySelector(".cat-mnode-label");
      if (typeof label.getComputedTextLength !== "function") return;
      const full = name(g.dataset.id);
      label.textContent = full;
      let text = full;
      while (text.length > 4 && label.getComputedTextLength() > W - 33) {
        text = text.slice(0, -1);
        label.textContent = `${text.trimEnd()}…`;
      }
    }
  }
  (document.fonts?.ready ?? Promise.resolve()).then(fitLabels).catch(() => {});

  if (typeof ResizeObserver === "function") {
    let last = "";
    new ResizeObserver(() => {
      const { w, h } = size();
      const now = `${w}x${h}`;
      if (now === last) return;
      last = now;
      stopMotion();
      Object.assign(view, pristine ? fitView() : bounded(view));
      apply();
    }).observe(stage);
  }

  Object.assign(view, fitView());
  apply();
  const coarse = !!window.matchMedia?.("(pointer: coarse)")?.matches;
  hint.textContent = coarse
    ? "Drag sideways to move · pinch to zoom · tap a set"
    : `Drag to move · pinch or ${isMac ? "⌘" : "Ctrl"} + scroll to zoom · click a set`;
  hint.classList.add("is-visible");
  setTimeout(() => hint.classList.remove("is-visible"), 4200);

  return { select, clearSelection, showFamily, view, fit: () => animateTo(fitView()) };
}
