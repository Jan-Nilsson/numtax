import {
  PROPERTY_REGISTRY,
  FAMILY_REGISTRY
} from '../registry.js';
import { FAMILY_ORDER, subfamilyOrder } from '../families.js';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderFormula(formula) {
  try {
    return katex.renderToString(formula, {
      throwOnError: false,
      displayMode: false
    });
  } catch {
    return escapeHtml(formula);
  }
}

function buildPopover(property) {
  return `
    <div class="popover">
      <div class="popover-formula">${renderFormula(property.formula)}</div>
      <p class="popover-desc">${escapeHtml(property.description)}</p>
    </div>`;
}

function buildMatchTags(rows, number) {
  const matches = rows.filter(row => row.result === true);

  let html =
    `<p class="results-heading">Properties of ` +
    `<span class="results-number">${escapeHtml(number)}</span></p>`;

  if (!matches.length) {
    return html +
      '<p class="no-matches">No properties found for this number.</p>';
  }

  html += '<ul class="match-list">';

  for (const row of matches) {
    const family = FAMILY_REGISTRY[row.property.family];

    html += `
      <li class="match-tag" tabindex="0" role="button" aria-expanded="false" aria-haspopup="true">
        <span class="match-category">${escapeHtml(family.label)}</span>
        <span class="match-name">${escapeHtml(row.property.label)}</span>
        ${buildPopover(row.property)}
      </li>`;
  }

  return html + '</ul>';
}

function buildFullTable(rows) {
  let html = '';

  for (const familyKey of FAMILY_ORDER) {
    const family = FAMILY_REGISTRY[familyKey];
    const familyRows = rows.filter(
      row => row.property.family === familyKey
    );

    if (!familyRows.length) continue;

    html += `
      <tbody>
        <tr class="category-header">
          <td colspan="2">
            <span class="category-header-name">${escapeHtml(family.label)}</span>
            <span class="category-header-desc">${escapeHtml(family.description)}</span>
          </td>
        </tr>
        <tr class="category-divider"><td colspan="2"></td></tr>`;

    for (const subfamilyKey of subfamilyOrder(familyKey)) {
      const categoryRows = familyRows.filter(
        row => row.property.subfamily === subfamilyKey
      );

      if (!categoryRows.length) continue;

      html += `
        <tr class="subfamily-header">
          <td colspan="2">${escapeHtml(family.subfamilies[subfamilyKey])}</td>
        </tr>`;

      for (const row of categoryRows) {
        const state =
          row.result === true
            ? 'row-yes'
            : row.result === false
              ? 'row-no'
              : 'row-error';

        const value =
          row.result === true
            ? '✓'
            : row.result === false
              ? '–'
              : escapeHtml(row.result);

        html += `
          <tr class="${state}">
            <td>
              <span class="set-name-wrap" tabindex="0" role="button" aria-expanded="false" aria-haspopup="true">
                ${escapeHtml(row.property.label)}
                ${buildPopover(row.property)}
              </span>
            </td>
            <td>${value}</td>
          </tr>`;
      }
    }

    html += '</tbody>';
  }

  return `
    <div class="table-wrap">
      <table class="results-table">
        <thead>
          <tr><th>Set</th><th>Element of?</th></tr>
        </thead>
        ${html}
      </table>
    </div>`;
}

function closeAllPopovers() {
  document
    .querySelectorAll('.match-tag.open, .set-name-wrap.open')
    .forEach(trigger => {
      trigger.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    });

  if (activeScrollCleanup) {
    activeScrollCleanup();
    activeScrollCleanup = null;
  }
}

let activeScrollCleanup = null;

function placePopover(trigger) {
  const popover = trigger.querySelector('.popover');
  if (!popover) return;

  const rect = trigger.getBoundingClientRect();
  // Measure the popover: on narrow screens CSS makes it wider or narrower
  // than its default 300px, and the position must follow the real size.
  const width = popover.offsetWidth || 300;
  const viewportWidth =
    document.documentElement.clientWidth || window.innerWidth;
  const gap = 10;
  const arrowSize = 6;

  if (
    rect.bottom < 0 ||
    rect.top > window.innerHeight ||
    rect.right < 0 ||
    rect.left > viewportWidth
  ) {
    closeAllPopovers();
    return;
  }

  let left = rect.left;

  // 16px (1rem) from the screen edge, the same margin CSS uses for the
  // full-width popover on phones.
  if (left + width > viewportWidth - 16) {
    left = viewportWidth - width - 16;
  }

  if (left < 16) left = 16;

  // The popover is already displayed here, so its real height is known.
  // Open above the trigger when it fits there, otherwise below it (or on
  // whichever side has more room when neither side fits).
  const height = popover.offsetHeight;
  const roomAbove = rect.top - gap - 8;
  const roomBelow = window.innerHeight - rect.bottom - gap - 8;
  const down =
    roomAbove >= height ? false : roomBelow >= height || roomBelow > roomAbove;

  popover.dataset.direction = down ? 'down' : 'up';
  popover.style.top = `${down ? rect.bottom + gap : Math.max(8, rect.top - gap - height)}px`;
  popover.style.left = `${left}px`;

  let arrow = popover.querySelector('.popover-arrow');

  if (!arrow) {
    arrow = document.createElement('span');
    arrow.className = 'popover-arrow';
    popover.appendChild(arrow);
  }

  arrow.style.left = `${Math.min(
    Math.max(
      rect.left - left + rect.width / 2 - arrowSize,
      arrowSize * 2
    ),
    width - arrowSize * 4
  )}px`;
}

function openPopover(trigger) {
  closeAllPopovers();

  trigger.classList.add('open');
  trigger.setAttribute('aria-expanded', 'true');

  const popover = trigger.querySelector('.popover');
  if (!popover) return;

  popover.setAttribute('role', 'tooltip');

  const id = `popover-${Math.random().toString(36).slice(2)}`;
  popover.id = id;
  trigger.setAttribute('aria-describedby', id);

  const update = () => placePopover(trigger);

  update();
  window.addEventListener('scroll', update, { passive: true });

  document
    .querySelectorAll('.results, .results-full')
    .forEach(el =>
      el.addEventListener('scroll', update, { passive: true })
    );

  activeScrollCleanup = () => {
    window.removeEventListener('scroll', update);

    document
      .querySelectorAll('.results, .results-full')
      .forEach(el =>
        el.removeEventListener('scroll', update)
      );
  };
}

function handleTriggerClick(event) {
  const trigger = event.target.closest(
    '.match-tag, .set-name-wrap'
  );

  if (!trigger) return;

  event.stopPropagation();

  const wasOpen = trigger.classList.contains('open');

  closeAllPopovers();

  if (!wasOpen) {
    openPopover(trigger);
  }
}

function handleTriggerKeydown(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;

  const trigger = event.target.closest(
    '.match-tag, .set-name-wrap'
  );

  if (!trigger) return;

  event.preventDefault();
  event.stopPropagation();

  const wasOpen = trigger.classList.contains('open');

  closeAllPopovers();

  if (!wasOpen) {
    openPopover(trigger);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('num-form');
  const input = document.getElementById('number');
  const results = document.getElementById('results');

  document.addEventListener('click', closeAllPopovers);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeAllPopovers();
    }
  });

  results.addEventListener('click', handleTriggerClick);
  results.addEventListener('keydown', handleTriggerKeydown);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    closeAllPopovers();
    results.innerHTML = '';

    const number = Number(input.value);

    if (!Number.isInteger(number)) {
      results.innerHTML =
        '<p class="error-msg">Please enter a valid integer.</p>';
      return;
    }

    if (
      number < 0 ||
      number > Number.MAX_SAFE_INTEGER
    ) {
      results.innerHTML =
        '<p class="error-msg">Number must be between 0 and 9,007,199,254,740,991 (2⁵³ − 1).</p>';
      return;
    }

    results.innerHTML =
      '<p class="loading">Calculating…</p>';

    // The predicates run synchronously on this thread, so give the browser
    // a chance to paint the loading message before the work starts.
    await new Promise(resolve => {
      requestAnimationFrame(() => setTimeout(resolve, 0));
      setTimeout(resolve, 100);
    });

    const rows = await Promise.all(
      PROPERTY_REGISTRY.map(async property => {
        try {
          return {
            property,
            result: Boolean(
              await Promise.resolve(
                property.predicate(number)
              )
            )
          };
        } catch (error) {
          // A RangeError means "outside the range this test can decide
          // exactly" (Wilson and Pillai primes above 10,000,000): report it
          // as not checked rather than as a failure.
          if (error instanceof RangeError) {
            return {
              property,
              result: `Not checked: ${error.message}`
            };
          }

          console.error(
            `Error executing ${property.key}:`,
            error
          );

          return {
            property,
            result: `Error: ${error.message}`
          };
        }
      })
    );

    results.innerHTML = `
      <div class="results-matches">
        ${buildMatchTags(rows, number)}
      </div>
      <details class="results-full">
        <summary>Full table</summary>
        ${buildFullTable(rows)}
      </details>`;
  });
});