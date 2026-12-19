
import {
  PROPERTY_REGISTRY,
  FAMILY_REGISTRY,
  MIN_CUSTOM_COUNT
} from '../registry.js';
import { FAMILY_ORDER, subfamilyOrder } from '../families.js';
import { SETS } from '../sets/registry.js';
import { drawPolar, polarNavigation } from './views/polar.js';
import { drawNumberLine, numberLineNavigation } from './views/number-line.js';
import { drawSquareSpiral, squareSpiralNavigation } from './views/square-spiral.js';
import { drawGaps, gapsNavigation } from './views/gaps.js';
import { drawDensity, densityNavigation } from './views/density.js';
import { drawModular } from './views/modular.js';
import { openZoom } from './views/zoom.js';

const VIEWS = [
  {
    key: 'polar',
    label: 'Polar',
    description: 'Integers plotted at angle n and radius √n.',
    canvasClass: '',
    ratio: 1
  },
  {
    key: 'number-line',
    label: 'Number Line',
    description: 'Set members plotted on a linear number axis.',
    canvasClass: 'number-line-wrap',
    ratio: 3.2
  },
  {
    key: 'square-spiral',
    label: 'Square Spiral',
    description: 'Set members arranged on a square integer spiral.',
    canvasClass: 'square-spiral-wrap',
    ratio: 1
  },
  {
    key: 'gaps',
    label: 'Gaps',
    description: 'Distances between consecutive members of the set.',
    canvasClass: 'gap-chart-wrap',
    ratio: 2.2
  },
  {
    key: 'density',
    label: 'Density',
    description: 'Cumulative proportion of members up to each integer.',
    canvasClass: 'density-chart-wrap',
    ratio: 2.2
  },
  {
    key: 'modular',
    label: 'Modular',
    description: 'Distribution of members across residue classes modulo 12.',
    canvasClass: 'modular-chart-wrap',
    ratio: 2.2
  }
];

const RENDERERS = {
  polar: drawPolar,
  'number-line': drawNumberLine,
  'square-spiral': drawSquareSpiral,
  gaps: drawGaps,
  density: drawDensity,
  modular: drawModular
};

/* How each view zooms in the enlarged dialog; the residue chart has only
   twelve bars and stays as it is. */
const NAVIGATION = {
  polar: polarNavigation,
  'number-line': numberLineNavigation,
  'square-spiral': squareSpiralNavigation,
  gaps: gapsNavigation,
  density: densityNavigation
};

/*
 * The previews on the home screen draw the prime numbers up to a limit that
 * is chosen per view, so that each picture shows what the view is good at:
 * the polar spiral needs thousands of points, the number line only a few
 * hundred.
 */
const PREVIEW_LIMITS = {
  polar: 12000,
  'number-line': 250,
  'square-spiral': 2500,
  gaps: 700,
  density: 4000,
  modular: 3000
};

const DEFAULT_PREVIEW_LIMIT = 1000;
const previewSamples = new Map();

function previewLimit(viewKey) {
  return PREVIEW_LIMITS[viewKey] ?? DEFAULT_PREVIEW_LIMIT;
}

function previewPrimes(viewKey) {
  if (!previewSamples.has(viewKey)) {
    const limit = previewLimit(viewKey);
    const composite = new Uint8Array(limit + 1);
    const primes = [];

    for (let n = 2; n <= limit; n += 1) {
      if (composite[n]) continue;
      primes.push(n);
      for (let multiple = n * n; multiple <= limit; multiple += n) {
        composite[multiple] = 1;
      }
    }

    previewSamples.set(viewKey, primes);
  }

  return previewSamples.get(viewKey);
}

const PROPERTIES = PROPERTY_REGISTRY.filter(
  property =>
    property.visualizations?.includes('polar') ||
    property.visualizations?.includes('number-line')
);

const home = document.getElementById('explore-home');
const header = document.getElementById('polar-view-header');
const grid = document.getElementById('polar-grid');

const searchInput = document.getElementById('explore-search');
const searchStatus = document.getElementById('explore-search-status');

let worker;
let requestId = 0;
let previewRenderFrame = null;
let searchTimer = null;

/*
 * Where the visitor is. It is mirrored in the address bar
 * (?view=…&family=…&q=…), so every screen has its own link and the
 * browser's Back button steps through the screens.
 */
const state = { view: null, family: null, query: '' };

// True once a view has been picked by hand, not implied by a search.
let viewChosen = false;

const SEARCH_RESULT_LIMIT = 24;
const FAMILY_KEYS = new Set(FAMILY_ORDER);
const VIEW_KEYS = new Set(VIEWS.map(view => view.key));

const pending = new Map();
const cache = new Map();
const customJobs = new Set();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function getPropertiesForView() {
  return PROPERTIES;
}

function getWorker() {
  if (worker) return worker;

  worker = new Worker(
    new URL('../workers/views.worker.js', import.meta.url),
    { type: 'module' }
  );

  worker.addEventListener('message', ({ data }) => {
    const callback = pending.get(data.requestId);
    if (!callback) return;

    pending.delete(data.requestId);

    if (data.error) {
      callback.reject(new Error(data.error));
    } else {
      callback.resolve(data.members);
    }
  });

  worker.addEventListener('error', error => {
    for (const callback of pending.values()) {
      callback.reject(new Error('The calculation worker failed.'));
    }

    pending.clear();
    worker = null;
    console.error('Views worker error:', error);
  });

  return worker;
}

function compute(key, scanLimit) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    pending.set(id, { resolve, reject });

    try {
      getWorker().postMessage({
        key,
        scanLimit,
        requestId: id
      });
    } catch (error) {
      pending.delete(id);
      reject(error);
    }
  });
}

/*
 * Custom ranges can take a few seconds, so each one runs in its own worker.
 * That worker reports progress and can simply be terminated if the user
 * cancels, changes the range or resets the card.
 */
function computeCustom(key, scanLimit, onProgress) {
  const customWorker = new Worker(
    new URL('../workers/views.worker.js', import.meta.url),
    { type: 'module' }
  );

  const id = ++requestId;
  let finish;

  const promise = new Promise((resolve, reject) => {
    finish = { resolve, reject };

    customWorker.addEventListener('message', ({ data }) => {
      if (data.requestId !== id) return;

      if (data.progress !== undefined) {
        onProgress(data.progress);
        return;
      }

      customWorker.terminate();

      if (data.error) {
        reject(new Error(data.error));
      } else {
        resolve(data.members);
      }
    });

    customWorker.addEventListener('error', error => {
      customWorker.terminate();
      console.error('Views worker error:', error);
      reject(new Error('The calculation worker failed.'));
    });

    customWorker.postMessage({
      key,
      scanLimit,
      requestId: id,
      reportProgress: true
    });
  });

  const job = {
    promise,
    cancel() {
      customWorker.terminate();
      finish.reject(new CustomRangeCancelled());
    }
  };

  customJobs.add(job);

  const forget = () => customJobs.delete(job);
  promise.then(forget, forget);

  return job;
}

// Leaving the card view cancels any custom range that is still running.
function cancelAllCustomJobs() {
  for (const job of [...customJobs]) job.cancel();
}

class CustomRangeCancelled extends Error {
  constructor() {
    super('Custom range cancelled');
    this.name = 'CustomRangeCancelled';
  }
}

async function getMembers(property, scanLimit) {
  const key = `${property.key}:${scanLimit}`;

  if (cache.has(key)) return cache.get(key);

  const members = await compute(property.key, scanLimit);
  cache.set(key, members);

  return members;
}

/* ───────────── Finding a property ───────────── */

function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Names and keywords of the matching set, so that "niven" finds Harshad numbers.
const SET_WORDS = new Map(
  SETS.filter(set => set.key).map(set => [
    set.key,
    `${set.name} ${(set.keywords ?? []).join(' ')}`
  ])
);

const SEARCH_INDEX = PROPERTIES.map(property => {
  const family = FAMILY_REGISTRY[property.family];

  return {
    property,
    name: normalize(property.label),
    alias: normalize(`${property.key} ${SET_WORDS.get(property.key) ?? ''}`),
    text: normalize(
      `${property.description ?? ''} ${family.label} ${family.subfamilies[property.subfamily]}`
    )
  };
});

/*
 * Every word of the query must match somewhere. A word that starts a word
 * of the label ranks first, then a match inside the label, in the aliases
 * and keywords, and finally in the description or the family names.
 */
function searchProperties(query, family) {
  const tokens = normalize(query).split(' ').filter(Boolean);
  const results = [];

  SEARCH_INDEX.forEach((entry, order) => {
    if (family && entry.property.family !== family) return;

    let score = 0;

    for (const token of tokens) {
      if (entry.name.split(' ').some(word => word.startsWith(token))) {
        score += 4;
      } else if (entry.name.includes(token)) {
        score += 3;
      } else if (entry.alias.includes(token)) {
        score += 2;
      } else if (entry.text.includes(token)) {
        score += 1;
      } else {
        return;
      }
    }

    results.push({ property: entry.property, score, order });
  });

  return results
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(result => result.property);
}

/* ───────────── Address bar ───────────── */

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  const family = params.get('family');

  state.query = (params.get('q') ?? '').trim();
  state.family = family && FAMILY_KEYS.has(family) ? family : null;
  state.view = view && VIEW_KEYS.has(view) ? view : null;

  if (!state.view && (state.family || state.query)) {
    state.view = VIEWS[0].key;
  }

  viewChosen = state.view !== null;
}

function urlForState() {
  const params = new URLSearchParams();

  if (state.view) params.set('view', state.view);
  if (state.family) params.set('family', state.family);
  if (state.query) params.set('q', state.query);

  const search = params.toString();

  return `${window.location.pathname}${search ? `?${search}` : ''}`;
}

/* ───────────── Rendering cards only when they are near the screen ───────────── */

let visibilityObserver = null;
const visibilityCallbacks = new WeakMap();

function whenVisible(element, callback) {
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }

  if (!visibilityObserver) {
    visibilityObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          visibilityObserver.unobserve(entry.target);

          const run = visibilityCallbacks.get(entry.target);
          visibilityCallbacks.delete(entry.target);

          if (run) run();
        }
      },
      { rootMargin: '400px 0px' }
    );
  }

  visibilityCallbacks.set(element, callback);
  visibilityObserver.observe(element);
}

function stopObservingVisibility() {
  if (visibilityObserver) visibilityObserver.disconnect();
}

function categoryCards(viewKey) {
  return FAMILY_ORDER.map(key => {
    const category = FAMILY_REGISTRY[key];
    const count = getPropertiesForView(viewKey).filter(
      property => property.family === key
    ).length;

    if (!count) return '';

    return `
      <button
        class="polar-category-card"
        data-category="${escapeHtml(key)}"
        type="button"
      >
        <span class="polar-category-title">
          ${escapeHtml(category.label)}
        </span>

        <span class="explore-card-description">
          ${escapeHtml(category.description)}
        </span>

        <span class="polar-category-count">
          ${count} properties
        </span>

        <span class="polar-category-arrow" aria-hidden="true">→</span>
      </button>
    `;
  }).join('');
}

/*
 * Each view card includes a canvas using the same renderer
 * as the full visualization.
 */
function viewCards() {
  return VIEWS.map(view => `
    <button
      class="polar-category-card explore-view-card"
      data-view="${escapeHtml(view.key)}"
      type="button"
      aria-label="${escapeHtml(view.label)}. ${escapeHtml(view.description)} Example preview using prime numbers up to ${previewLimit(view.key).toLocaleString('en-US')}."
    >
      <span
        class="polar-canvas-wrap explore-view-preview ${view.canvasClass}"
        aria-hidden="true"
      >
        <canvas
          class="polar-canvas explore-preview-canvas"
          data-view-preview="${escapeHtml(view.key)}"
          aria-hidden="true"
        ></canvas>
      </span>

      <span class="polar-category-title">
        ${escapeHtml(view.label)}
      </span>

      <span class="explore-card-description">
        ${escapeHtml(view.description)}
      </span>

      <span class="explore-view-example">
        Example · primes ≤ ${previewLimit(view.key).toLocaleString('en-US')}
      </span>

      <span class="polar-category-arrow" aria-hidden="true">→</span>
    </button>
  `).join('');
}

/*
 * Draw preview canvases only after the cards have been inserted
 * into the visible page, so their dimensions can be measured.
 */
function renderViewPreviews() {
  if (!home || home.hidden) return;

  home.querySelectorAll('[data-view-preview]').forEach(canvas => {
    const viewKey = canvas.dataset.viewPreview;
    const renderer = RENDERERS[viewKey];

    if (!renderer) return;

    try {
      renderer(canvas, previewPrimes(viewKey), previewLimit(viewKey), {
        cover: true
      });
    } catch (error) {
      console.error(`Could not render ${viewKey} preview:`, error);
    }
  });
}

function scheduleViewPreviewRender() {
  if (previewRenderFrame !== null) {
    cancelAnimationFrame(previewRenderFrame);
  }

  previewRenderFrame = requestAnimationFrame(() => {
    previewRenderFrame = null;
    renderViewPreviews();
  });
}

function setScreen(screen) {
  home.hidden = screen !== 'home';
  header.hidden = screen === 'home';
  grid.hidden = screen === 'home';
}

/*
 * Moves to another screen. Opening a different view or family adds a
 * history entry; typing in the search box only rewrites the current one.
 */
function go(patch, { focus = false } = {}) {
  const before = { view: state.view, family: state.family };

  Object.assign(state, patch);

  if (state.query && !state.view) state.view = VIEWS[0].key;

  // Clearing a search that only implied the default view goes back home.
  if (!state.query && !state.family && !viewChosen) state.view = null;

  const next = urlForState();
  const current = `${window.location.pathname}${window.location.search}`;

  if (next !== current) {
    const structural =
      before.view !== state.view || before.family !== state.family;

    try {
      window.history[structural ? 'pushState' : 'replaceState'](null, '', next);
    } catch {
      /* ignore (e.g. sandboxed previews) */
    }
  }

  render({ focus });
}

function chooseView(viewKey, options) {
  viewChosen = true;
  go({ view: viewKey }, options);
}

function render({ focus = false } = {}) {
  cancelAllCustomJobs();
  stopObservingVisibility();

  if (searchInput && searchInput.value.trim() !== state.query) {
    searchInput.value = state.query;
  }

  if (!state.view) {
    renderHome();
  } else if (state.family || state.query) {
    renderProperties();
  } else {
    renderFamilyPicker();
  }

  if (focus) {
    const target = state.view
      ? header.querySelector('.polar-view-title')
      : document.querySelector('.explore-header h1');

    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
}

function setStatus(message) {
  if (searchStatus) searchStatus.textContent = message;
}

function setTitle(parts) {
  document.title = [...parts, 'Numtax'].join(' — ');
}

function renderHome() {
  setScreen('home');
  setStatus('');
  setTitle(['Visualizations']);

  home.innerHTML = `
    <section class="explore-section">
      <h2 class="explore-section-title">Choose a view</h2>

      <div class="polar-category-grid">
        ${viewCards()}
      </div>
    </section>
  `;

  scheduleViewPreviewRender();

  home.querySelectorAll('[data-view]').forEach(button => {
    button.addEventListener('click', () => {
      chooseView(button.dataset.view, { focus: true });
    });
  });
}

function renderToolbar({ title, subtitle, backLabel, onBack }) {
  const current = VIEWS.find(view => view.key === state.view);

  header.innerHTML = `
    <div class="polar-view-label">
      ${escapeHtml(subtitle)}
    </div>

    <div class="polar-view-title">
      ${escapeHtml(title)}
    </div>

    <p class="explore-view-description">
      <strong>${escapeHtml(current.label)}.</strong>
      ${escapeHtml(current.description)}
    </p>

    <div class="explore-toolbar">
      <div
        class="explore-view-switch"
        role="group"
        aria-label="Select visualization"
      >
        ${VIEWS.map(view => `
          <button
            class="explore-mode-btn ${view.key === state.view ? 'active' : ''}"
            data-view="${escapeHtml(view.key)}"
            type="button"
            aria-pressed="${view.key === state.view}"
            title="${escapeHtml(view.description)}"
          >${escapeHtml(view.label)}</button>
        `).join('')}
      </div>

      <label class="explore-mobile-view-wrap">
        <span class="explore-mobile-view-label">View</span>

        <select
          class="explore-mobile-view-select"
          data-mobile-view
          aria-label="Select visualization"
        >
          ${VIEWS.map(view => `
            <option
              value="${escapeHtml(view.key)}"
              ${view.key === state.view ? 'selected' : ''}
            >${escapeHtml(view.label)}</option>
          `).join('')}
        </select>
      </label>

      <button class="polar-back-btn" data-back type="button">
        ${escapeHtml(backLabel)}
      </button>
    </div>
  `;

  header.querySelectorAll('[data-view]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.view !== state.view) chooseView(button.dataset.view);
    });
  });

  header.querySelector('[data-mobile-view]').addEventListener(
    'change',
    event => {
      if (event.target.value !== state.view) chooseView(event.target.value);
    }
  );

  header.querySelector('[data-back]').addEventListener('click', onBack);
}

function renderFamilyPicker() {
  setScreen('families');
  setStatus('');

  const view = VIEWS.find(item => item.key === state.view);

  setTitle([view.label, 'Visualizations']);

  renderToolbar({
    title: view.label,
    subtitle: 'Choose a family',
    backLabel: '← All views',
    onBack: () => {
      viewChosen = false;
      go({ view: null, family: null, query: '' }, { focus: true });
    }
  });

  grid.className = 'polar-category-grid';
  grid.innerHTML = categoryCards(state.view);

  grid.querySelectorAll('[data-category]').forEach(button => {
    button.addEventListener('click', () => {
      go({ family: button.dataset.category }, { focus: true });
    });
  });
}

function renderProperties() {
  setScreen('properties');

  const view = VIEWS.find(item => item.key === state.view);
  const family = state.family ? FAMILY_REGISTRY[state.family] : null;
  const matches = searchProperties(state.query, state.family);

  setTitle([
    family ? family.label : `“${state.query}”`,
    view.label,
    'Visualizations'
  ]);

  renderToolbar({
    title: family ? family.label : `“${state.query}”`,
    subtitle: family
      ? (state.query ? `Properties matching “${state.query}”` : 'Properties')
      : 'Search results',
    backLabel: family ? '← Families' : '← Clear search',
    onBack: () => {
      if (family) {
        go({ family: null, query: '' }, { focus: true });
      } else {
        go({ query: '' }, { focus: true });
      }
    }
  });

  grid.className = 'polar-grid';
  grid.innerHTML = '';

  if (!matches.length) {
    setStatus('No property matches.');

    const empty = document.createElement('p');
    empty.className = 'explore-results-note';
    empty.textContent = family
      ? `No property of ${family.label} matches “${state.query}”.`
      : `No property matches “${state.query}”. Try another name, or clear the search to browse by family.`;
    grid.appendChild(empty);

    return;
  }

  const shown = family ? matches : matches.slice(0, SEARCH_RESULT_LIMIT);
  const noun = matches.length === 1 ? 'property' : 'properties';

  if (shown.length < matches.length) {
    setStatus(`Showing the first ${shown.length} of ${matches.length} matching properties.`);
  } else {
    setStatus(`${matches.length} ${noun}.`);
  }

  if (!family) {
    const note = document.createElement('p');
    note.className = 'explore-results-note';
    note.textContent = shown.length < matches.length
      ? `Showing the first ${shown.length} of ${matches.length} matching properties. Add a word to narrow the search.`
      : `${matches.length} ${noun} across all families.`;
    grid.appendChild(note);

    shown.forEach(property => {
      grid.appendChild(createPropertyCard(property, state.view));
    });

    return;
  }

  for (const subfamilyKey of subfamilyOrder(state.family)) {
    const group = shown.filter(
      property => property.subfamily === subfamilyKey
    );

    if (!group.length) continue;

    const heading = document.createElement('h3');
    heading.className = 'polar-subfamily-heading';
    heading.textContent = family.subfamilies[subfamilyKey];
    grid.appendChild(heading);

    group.forEach(property => {
      grid.appendChild(createPropertyCard(property, state.view));
    });
  }
}

function createPropertyCard(property, viewKey) {
  const view = VIEWS.find(item => item.key === viewKey);
  const renderer = RENDERERS[viewKey];

  const card = document.createElement('article');
  card.className = 'polar-card';

  card.innerHTML = `
    <div class="polar-card-header">
      <div>
        <div class="polar-card-title">
          ${escapeHtml(property.label)}
        </div>

        <div class="polar-card-category">
          ${escapeHtml(FAMILY_REGISTRY[property.family].label)} · ${escapeHtml(FAMILY_REGISTRY[property.family].subfamilies[property.subfamily])}
        </div>
      </div>

      <div class="polar-card-actions">
        <button
          class="polar-expand-btn"
          type="button"
          title="Enlarge"
          aria-label="Enlarge ${escapeHtml(property.label)} in the ${escapeHtml(view.label)} view"
          disabled
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
            <path d="M7.5 1.5h3v3M10.5 1.5 6.5 5.5M4.5 10.5h-3v-3M1.5 10.5l4-4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <button class="polar-exhaustive-btn" type="button">
          + More
        </button>
      </div>
    </div>

    <div class="polar-canvas-wrap ${view.canvasClass}">
      <canvas
        class="polar-canvas"
        aria-label="${escapeHtml(property.label)} in ${escapeHtml(view.label)} view"
      ></canvas>

      <div class="polar-loading">Rendering...</div>
    </div>

    <form class="polar-range" novalidate>
      <label class="polar-range-label" for="range-${escapeHtml(property.key)}">
        Scan up to
      </label>

      <input
        class="polar-range-input"
        id="range-${escapeHtml(property.key)}"
        type="number"
        inputmode="numeric"
        min="${MIN_CUSTOM_COUNT}"
        max="${property.maxCount}"
        step="1"
        placeholder="max ${property.maxCount.toLocaleString('en-US')}"
        autocomplete="off"
      >

      <button class="polar-range-apply" type="submit">Apply</button>
      <button class="polar-range-reset" type="button" hidden>Reset</button>

      <p class="polar-range-message" role="status" aria-live="polite"></p>
    </form>

    <div class="polar-card-footer"></div>
  `;

  const canvas = card.querySelector('.polar-canvas');
  const loading = card.querySelector('.polar-loading');
  const footer = card.querySelector('.polar-card-footer');
  const moreButton = card.querySelector('.polar-exhaustive-btn');
  const expandButton = card.querySelector('.polar-expand-btn');
  const canvasWrap = card.querySelector('.polar-canvas-wrap');
  const rangeForm = card.querySelector('.polar-range');
  const rangeInput = card.querySelector('.polar-range-input');
  const rangeReset = card.querySelector('.polar-range-reset');
  const rangeMessage = card.querySelector('.polar-range-message');

  const state = {
    defaultMembers: [],
    showingMore: false,
    hasMore: property.defaultCount !== property.exhaustiveCount,
    customRange: null,
    customJob: null,
    shown: null
  };

  function render(members, scanLimit) {
    renderer(canvas, members, scanLimit);
    loading.style.display = 'none';
    updateFooter(footer, members.length, scanLimit);

    state.shown = { members, scanLimit };
    expandButton.disabled = false;
    canvasWrap.dataset.zoomable = '';
  }

  // The enlarged picture shows what the card shows now: same members, same range.
  function expand() {
    if (!state.shown) return;

    const { members, scanLimit } = state.shown;
    const family = FAMILY_REGISTRY[property.family];

    openZoom({
      title: property.label,
      subtitle: `${view.label} view · ${family.label} · ${family.subfamilies[property.subfamily]}`,
      description: view.description,
      footerHtml: footerHtml(members.length, scanLimit),
      ratio: view.ratio,
      draw: (target, camera) => renderer(target, members, scanLimit, camera ? { camera } : undefined),
      navigate: NAVIGATION[viewKey]?.({ members, scanLimit }),
      opener: expandButton
    });
  }

  async function loadDefault() {
    try {
      state.defaultMembers = await getMembers(
        property,
        property.defaultCount
      );

      render(state.defaultMembers, property.defaultCount);
      moreButton.disabled = !state.hasMore;
    } catch (error) {
      loading.textContent = 'Error';
      moreButton.disabled = true;
      console.error(error);
    }
  }

  async function loadMore() {
    if (!state.hasMore || state.showingMore) return;

    moreButton.disabled = true;
    moreButton.textContent = '…';

    try {
      const members = await getMembers(
        property,
        property.exhaustiveCount
      );

      if (members.length <= state.defaultMembers.length) {
        state.hasMore = false;
        state.showingMore = false;
        moreButton.textContent = '+ More';
        render(state.defaultMembers, property.defaultCount);
        return;
      }

      state.showingMore = true;
      moreButton.textContent = '− Less';
      render(members, property.exhaustiveCount);
    } catch (error) {
      moreButton.textContent = '+ More';
      console.error(error);
    } finally {
      moreButton.disabled = !state.hasMore && !state.showingMore;
    }
  }

  function loadLess() {
    state.showingMore = false;
    moreButton.textContent = '+ More';
    moreButton.disabled = !state.hasMore;
    render(state.defaultMembers, property.defaultCount);
  }

  function setRangeMessage(text) {
    rangeMessage.textContent = text;
  }

  function validateRange(raw) {
    const text = String(raw).trim();

    if (!/^\d+$/.test(text)) {
      return { error: 'Enter a whole number.' };
    }

    const value = Number(text);

    if (value < MIN_CUSTOM_COUNT) {
      return { error: `The minimum is ${MIN_CUSTOM_COUNT}.` };
    }

    if (value > property.maxCount) {
      return {
        error: `The maximum for this set is ${property.maxCount.toLocaleString('en-US')}.`
      };
    }

    return { value };
  }

  function stopCustomJob() {
    if (!state.customJob) return;

    const job = state.customJob;
    state.customJob = null;
    job.cancel();
  }

  function resetToDefault() {
    stopCustomJob();

    state.customRange = null;
    state.showingMore = false;

    rangeInput.value = '';
    rangeReset.hidden = true;
    setRangeMessage('');

    loading.style.display = 'none';
    loading.textContent = 'Rendering...';

    moreButton.textContent = '+ More';
    moreButton.disabled = !state.hasMore;

    render(state.defaultMembers, property.defaultCount);
  }

  async function applyCustomRange(event) {
    event.preventDefault();

    const { value, error } = validateRange(rangeInput.value);

    if (error) {
      setRangeMessage(error);
      return;
    }

    stopCustomJob();
    setRangeMessage('');

    const cached = cache.get(`${property.key}:${value}`);

    let members;

    if (cached) {
      members = cached;
    } else {
      loading.style.display = 'flex';
      loading.textContent = 'Calculating… 0%';
      rangeReset.hidden = false;
      moreButton.disabled = true;

      const job = computeCustom(property.key, value, progress => {
        loading.textContent = `Calculating… ${Math.floor(progress * 100)}%`;
      });

      state.customJob = job;

      try {
        members = await job.promise;
      } catch (jobError) {
        if (jobError instanceof CustomRangeCancelled) return;

        state.customJob = null;
        loading.style.display = 'none';
        loading.textContent = 'Rendering...';
        setRangeMessage(`Could not calculate this range: ${jobError.message}`);
        rangeReset.hidden = state.customRange === null;
        moreButton.disabled = state.customRange !== null || !state.hasMore;
        return;
      }

      state.customJob = null;
    }

    state.customRange = value;
    state.showingMore = false;

    rangeReset.hidden = false;
    moreButton.textContent = '+ More';
    moreButton.disabled = true;

    loading.textContent = 'Rendering...';
    render(members, value);
  }

  expandButton.addEventListener('click', expand);
  canvasWrap.addEventListener('click', expand);

  rangeForm.addEventListener('submit', applyCustomRange);
  rangeReset.addEventListener('click', resetToDefault);

  moreButton.disabled = !state.hasMore;

  moreButton.addEventListener('click', () => {
    if (state.showingMore) {
      loadLess();
    } else {
      loadMore();
    }
  });

  // Only the cards near the screen are calculated, so a long family opens at once.
  whenVisible(card, loadDefault);

  return card;
}

function footerHtml(memberCount, scanned) {
  const density = scanned
    ? Number((memberCount / scanned * 100).toFixed(2))
    : 0;

  return `<span class="polar-count">${memberCount.toLocaleString("en-US")}</span> members in first ` +
    `<span class="polar-count">${scanned.toLocaleString("en-US")}</span> integers · ` +
    `<span class="polar-count">${density}%</span> density`;
}

function updateFooter(footer, memberCount, scanned) {
  footer.innerHTML = footerHtml(memberCount, scanned);
}

window.addEventListener('resize', scheduleViewPreviewRender, {
  passive: true
});

if (searchInput) {
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
      const query = searchInput.value.trim();

      if (query !== state.query) go({ query });
    }, 200);
  });

  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      clearTimeout(searchTimer);
      go({ query: '' });
    }
  });

  // "/" jumps to the search box, as in the Sets page.
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;

    const tag = document.activeElement?.tagName;

    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    event.preventDefault();
    searchInput.focus();
  });
}

window.addEventListener('popstate', () => {
  readUrl();
  render();
});

readUrl();
render();
