
import {
  PROPERTY_REGISTRY,
  FAMILY_REGISTRY,
  MIN_CUSTOM_COUNT
} from '../registry.js';
import { FAMILY_ORDER, subfamilyOrder } from '../families.js';
import { drawPolar } from './views/polar.js';
import { drawNumberLine } from './views/number-line.js';
import { drawSquareSpiral } from './views/square-spiral.js';
import { drawGaps } from './views/gaps.js';
import { drawDensity } from './views/density.js';
import { drawModular } from './views/modular.js';

const VIEWS = [
  {
    key: 'polar',
    label: 'Polar',
    description: 'Integers plotted at angle n and radius √n.',
    canvasClass: ''
  },
  {
    key: 'number-line',
    label: 'Number Line',
    description: 'Set members plotted on a linear number axis.',
    canvasClass: 'number-line-wrap'
  },
  {
    key: 'square-spiral',
    label: 'Square Spiral',
    description: 'Set members arranged on a square integer spiral.',
    canvasClass: 'square-spiral-wrap'
  },
  {
    key: 'gaps',
    label: 'Gaps',
    description: 'Distances between consecutive members of the set.',
    canvasClass: 'gap-chart-wrap'
  },
  {
    key: 'density',
    label: 'Density',
    description: 'Cumulative proportion of members up to each integer.',
    canvasClass: 'density-chart-wrap'
  },
  {
    key: 'modular',
    label: 'Modular',
    description: 'Distribution of members across residue classes modulo 12.',
    canvasClass: 'modular-chart-wrap'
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

/*
 * Shared sample for the six view previews:
 * all primes below 50, using the same scan limit.
 */
const SAMPLE_PRIMES = [
  2, 3, 5, 7, 11, 13, 17, 19,
  23, 29, 31, 37, 41, 43, 47
];

const SAMPLE_SCAN_LIMIT = 50;

const PROPERTIES = PROPERTY_REGISTRY.filter(
  property =>
    property.visualizations?.includes('polar') ||
    property.visualizations?.includes('number-line')
);

const home = document.getElementById('explore-home');
const header = document.getElementById('polar-view-header');
const grid = document.getElementById('polar-grid');

let worker;
let requestId = 0;
let selectedCategory = null;
let selectedView = null;
let previewRenderFrame = null;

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
      aria-label="${escapeHtml(view.label)}. ${escapeHtml(view.description)} Example preview using prime numbers up to 50."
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
        Example · primes ≤ 50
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
      renderer(canvas, SAMPLE_PRIMES, SAMPLE_SCAN_LIMIT);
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
  cancelAllCustomJobs();

  home.hidden = screen !== 'home';
  header.hidden = screen === 'home';
  grid.hidden = screen === 'home';
}

function renderHome() {
  selectedCategory = null;
  selectedView = null;

  setScreen('home');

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
      selectedView = button.dataset.view;
      renderCategoryPicker();
    });
  });
}

function changeView(nextView) {
  if (nextView === selectedView) return;

  selectedView = nextView;

  if (selectedCategory) {
    const categorySupported = getPropertiesForView(nextView).some(
      property => property.family === selectedCategory
    );

    if (categorySupported) {
      renderPropertyView(selectedCategory);
    } else {
      renderCategoryPicker();
    }
  } else {
    renderCategoryPicker();
  }
}

function renderToolbar(title, subtitle, backLabel, onBack) {
  header.innerHTML = `
    <div class="polar-view-label">
      ${escapeHtml(subtitle)}
    </div>

    <div class="polar-view-title">
      ${escapeHtml(title)}
    </div>

    <div class="explore-toolbar">
      <div
        class="explore-view-switch"
        role="group"
        aria-label="Select visualization"
      >
        ${VIEWS.map(view => `
          <button
            class="explore-mode-btn ${view.key === selectedView ? 'active' : ''}"
            data-view="${escapeHtml(view.key)}"
            type="button"
            aria-pressed="${view.key === selectedView}"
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
              ${view.key === selectedView ? 'selected' : ''}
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
      changeView(button.dataset.view);
    });
  });

  header.querySelector('[data-mobile-view]').addEventListener(
    'change',
    event => {
      changeView(event.target.value);
    }
  );

  header.querySelector('[data-back]').addEventListener('click', onBack);
}

function renderCategoryPicker() {
  selectedCategory = null;

  setScreen('categories');

  const view = VIEWS.find(item => item.key === selectedView);

  renderToolbar(
    view.label,
    'Choose a family',
    '← All views',
    renderHome
  );

  grid.className = 'polar-category-grid';
  grid.innerHTML = categoryCards(selectedView);

  grid.querySelectorAll('[data-category]').forEach(button => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.category;
      renderPropertyView(selectedCategory);
    });
  });
}

function renderPropertyView(categoryKey) {
  selectedCategory = categoryKey;

  setScreen('properties');

  const family = FAMILY_REGISTRY[categoryKey];

  renderToolbar(
    family.label,
    'Properties',
    '← Families',
    renderCategoryPicker
  );

  grid.className = 'polar-grid';
  grid.innerHTML = '';

  const properties = getPropertiesForView(selectedView)
    .filter(property => property.family === categoryKey);

  for (const subfamilyKey of subfamilyOrder(categoryKey)) {
    const group = properties.filter(
      property => property.subfamily === subfamilyKey
    );

    if (!group.length) continue;

    const heading = document.createElement('h3');
    heading.className = 'polar-subfamily-heading';
    heading.textContent = family.subfamilies[subfamilyKey];
    grid.appendChild(heading);

    group.forEach(property => {
      grid.appendChild(createPropertyCard(property, selectedView));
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

      <button class="polar-exhaustive-btn" type="button">
        + More
      </button>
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
  const rangeForm = card.querySelector('.polar-range');
  const rangeInput = card.querySelector('.polar-range-input');
  const rangeReset = card.querySelector('.polar-range-reset');
  const rangeMessage = card.querySelector('.polar-range-message');

  const state = {
    defaultMembers: [],
    showingMore: false,
    hasMore: property.defaultCount !== property.exhaustiveCount,
    customRange: null,
    customJob: null
  };

  function render(members, scanLimit) {
    renderer(canvas, members, scanLimit);
    loading.style.display = 'none';
    updateFooter(footer, members.length, scanLimit);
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

  loadDefault();

  return card;
}

function updateFooter(footer, memberCount, scanned) {
  const density = scanned
    ? Number((memberCount / scanned * 100).toFixed(2))
    : 0;

  footer.innerHTML =
    `<span class="polar-count">${memberCount.toLocaleString()}</span> members in first ` +
    `<span class="polar-count">${scanned.toLocaleString()}</span> integers · ` +
    `<span class="polar-count">${density}%</span> density`;
}

window.addEventListener('resize', scheduleViewPreviewRender, {
  passive: true
});

renderHome();
