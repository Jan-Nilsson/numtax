import {
  PROPERTY_REGISTRY,
  FAMILY_REGISTRY
} from '../registry.js';
import { FAMILY_ORDER, subfamilyOrder } from '../families.js';
import { numberProfile, MAX_LISTED_DIVISORS } from '../profile.js';
import { NOTABLE_NUMBERS } from '../notable.js';
import { numberPages } from '../number-pages.js';
import { explain } from '../explain.js';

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

// Property key -> id of its entry in the Sets catalogue, loaded when a number
// is classified (the catalogue is large and the page does not need it before).
let setIdByKey = new Map();
// The numbers with a page of their own (numbers/<n>/), found from the same
// catalogue.
let numbersWithPage = new Set();

async function loadSetLinks() {
  if (setIdByKey.size) return;

  try {
    const { SETS } = await import('../sets/registry.js');
    setIdByKey = new Map(
      SETS.filter(set => set.key).map(set => [set.key, set.id])
    );
    numbersWithPage = new Set(numberPages(SETS));
  } catch (error) {
    // Without the catalogue the popovers simply have no link.
    console.error('Could not load the Sets catalogue:', error);
  }
}

// Each popover has its own id, so that its button can point at it.
let popoverCount = 0;

function nextPopoverId() {
  popoverCount += 1;
  return `popover-${popoverCount}`;
}

// For a property the number has, the popover also says why (js/explain.js).
function buildPopover(property, id, number = null) {
  const setId = setIdByKey.get(property.key);
  const link = setId
    ? `<a class="popover-link" href="sets/${encodeURIComponent(setId)}/">` +
      'Definition and proofs →</a>'
    : '';

  const reason = number === null ? null : explain(property.key, number);
  const why = reason
    ? `<p class="popover-why"><span class="popover-why-label">Why ${escapeHtml(number.toLocaleString('en-US'))}</span>${escapeHtml(reason)}</p>`
    : '';

  return `
    <div class="popover" id="${id}">
      <div class="popover-formula">${renderFormula(property.formula)}</div>
      <p class="popover-desc">${escapeHtml(property.description)}</p>
      ${why}
      ${link}
    </div>`;
}

function buildMatchTags(rows, number) {
  const matches = rows.filter(row => row.result === true);

  let html =
    `<h2 class="results-heading">Properties of ` +
    `<span class="results-number">${escapeHtml(number)}</span></h2>`;

  if (!matches.length) {
    return html +
      '<p class="no-matches">No properties found for this number.</p>';
  }

  html += '<ul class="match-list">';

  for (const row of matches) {
    const family = FAMILY_REGISTRY[row.property.family];
    const id = nextPopoverId();

    html += `
      <li class="match-tag">
        <button class="popover-trigger match-trigger" type="button" aria-expanded="false" aria-controls="${id}">
          <span class="match-category">${escapeHtml(family.label)}</span>
          <span class="match-name">${escapeHtml(row.property.label)}</span>
        </button>
        ${buildPopover(row.property, id, number)}
      </li>`;
  }

  return html + '</ul>';
}

function buildFullTable(rows, number) {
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

        const id = nextPopoverId();

        html += `
          <tr class="${state}">
            <td>
              <span class="set-name-wrap">
                <button class="popover-trigger set-name-btn" type="button" aria-expanded="false" aria-controls="${id}">${escapeHtml(row.property.label)}</button>
                ${buildPopover(row.property, id, row.result === true ? number : null)}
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

// Numbers are grouped with commas (1,234,567), like the range message below.
function formatNumber(value) {
  return value.toLocaleString('en-US');
}

function formatFactorization(profile) {
  if (profile.kind === 'unit') {
    return '1 is a unit: neither prime nor composite.';
  }

  if (profile.kind === 'prime') {
    return `${formatNumber(profile.n)} is prime.`;
  }

  return profile.factors
    .map(([prime, exponent]) =>
      exponent === 1
        ? formatNumber(prime)
        : `${formatNumber(prime)}<sup>${exponent}</sup>`
    )
    .join(' · ');
}

function formatDivisors(profile) {
  const count =
    `${formatNumber(profile.tau)} ${profile.tau === 1n ? 'divisor' : 'divisors'}`;

  if (!profile.divisors) {
    return `${count} (more than ${MAX_LISTED_DIVISORS}, so they are not listed)`;
  }

  return `${count}: ${profile.divisors.map(formatNumber).join(', ')}`;
}

// Binary in groups of four bits, counted from the right.
function formatBinary(profile) {
  const groups = profile.binary.replace(/(?=(?:.{4})+$)/g, ' ').trim();
  const bits = profile.binary.length;

  return `<span class="profile-mono">${groups}</span>` +
    `<span class="profile-note"> ${bits} ${bits === 1 ? 'bit' : 'bits'}, ` +
    `${profile.ones} ${profile.ones === 1 ? 'one' : 'ones'}</span>`;
}

function formatDigits(profile) {
  const { count, sum, root, reversed } = profile.digits;

  return `${count} ${count === 1 ? 'digit' : 'digits'}, sum ${sum}, ` +
    `digital root ${root}, reversed ${formatNumber(reversed)}`;
}

function formatNeighbours(profile) {
  const previous = profile.previousPrime === null
    ? 'none below'
    : formatNumber(profile.previousPrime);

  return `previous ${previous} · next ${formatNumber(profile.nextPrime)}`;
}

function buildProfile(profile) {
  const item = (label, value, { wide = false, title = '' } = {}) => `
    <div class="profile-item${wide ? ' profile-item-wide' : ''}">
      <dt${title ? ` title="${escapeHtml(title)}"` : ''}>${label}</dt>
      <dd>${value}</dd>
    </div>`;

  let items = '';

  if (profile.kind === 'zero') {
    items += item(
      'Factorization',
      '0 has no prime factorization, and every integer divides 0.',
      { wide: true }
    );
  } else {
    items += item('Factorization', formatFactorization(profile), { wide: true });
    items += item('Divisors', formatDivisors(profile), { wide: true });
    items += item(
      'Sum of divisors',
      `${formatNumber(profile.sigma)} <span class="profile-note">σ(n)</span>`,
      { title: 'The sum of all positive divisors, n included' }
    );
    items += item(
      'Totient',
      `${formatNumber(profile.phi)} <span class="profile-note">φ(n)</span>`,
      { title: 'How many integers from 1 to n have no common factor with n' }
    );
    items += item(
      'Proper divisor sum',
      `${formatNumber(profile.aliquot)} <span class="profile-note">σ(n) − n</span>`,
      { title: 'The sum of the divisors smaller than n' }
    );
    items += item(
      'Prime factors',
      `${profile.omega} distinct, ${profile.bigOmega} with multiplicity ` +
        '<span class="profile-note">ω(n), Ω(n)</span>'
    );
  }

  items += item('Binary', formatBinary(profile));
  items += item('Hexadecimal', `<span class="profile-mono">0x${profile.hex}</span>`);
  items += item('Decimal digits', formatDigits(profile));
  items += item('Nearest primes', formatNeighbours(profile));

  return `
    <section class="profile" aria-labelledby="profile-heading">
      <h2 class="results-heading" id="profile-heading">Profile</h2>
      <dl class="profile-grid">${items}
      </dl>
    </section>`;
}

// A popover is a disclosure: a real button shows and hides the panel that
// follows it, so keyboard users reach the panel's link with the next Tab.
// With restoreFocus, focus that is inside the closing popover goes back to
// its button instead of being lost.
function closeAllPopovers({ restoreFocus = false } = {}) {
  document
    .querySelectorAll('.match-tag.open, .set-name-wrap.open')
    .forEach(wrap => {
      const button = wrap.querySelector('.popover-trigger');

      if (restoreFocus && wrap.contains(document.activeElement)) {
        button.focus();
      }

      wrap.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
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

function openPopover(wrap) {
  closeAllPopovers();

  wrap.classList.add('open');
  wrap.querySelector('.popover-trigger').setAttribute('aria-expanded', 'true');

  const update = () => placePopover(wrap);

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
  // A click on the link inside a popover just follows the link.
  if (event.target.closest('a')) return;

  // A click elsewhere in the popover keeps it open, so its text can be selected.
  if (event.target.closest('.popover')) {
    event.stopPropagation();
    return;
  }

  const button = event.target.closest('.popover-trigger');

  if (!button) return;

  event.stopPropagation();

  const wrap = button.closest('.match-tag, .set-name-wrap');
  const wasOpen = wrap.classList.contains('open');

  closeAllPopovers();

  if (!wasOpen) {
    openPopover(wrap);
  }
}

// Tabbing out of an open popover closes it. Focus that simply disappears
// (a click on the popover's text) leaves it open.
function handleFocusOut(event) {
  const wrap = event.target.closest('.match-tag, .set-name-wrap');

  if (!wrap || !wrap.classList.contains('open')) return;

  if (event.relatedTarget && !wrap.contains(event.relatedTarget)) {
    closeAllPopovers();
  }
}

// Reads what was typed: digits only, with an optional "+" and spaces or
// underscores between groups of digits ("1 000 000"). Decimals, exponents
// ("1e3") and other bases are refused, so that what is classified is always
// exactly what was written. The range is checked on the digits, before any
// rounding to a floating-point number could happen.
const MAX_DIGITS = String(Number.MAX_SAFE_INTEGER);

function parseInteger(value) {
  const text = String(value).trim();

  if (/^-\s*\d/.test(text)) return { error: 'range' };

  const match = /^\+?(\d[\d _\u00a0\u202f]*)$/.exec(text);
  if (!match || /[ _\u00a0\u202f]$/.test(match[1])) return { error: 'invalid' };

  const digits = match[1].replace(/[ _\u00a0\u202f]/g, '').replace(/^0+(?=\d)/, '');

  if (
    digits.length > MAX_DIGITS.length ||
    (digits.length === MAX_DIGITS.length && digits > MAX_DIGITS)
  ) {
    return { error: 'range' };
  }

  return { number: Number(digits) };
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('num-form');
  const input = document.getElementById('number');
  const results = document.getElementById('results');
  const baseTitle = document.title;
  const status = document.getElementById('classify-status');

  // Screen readers hear a short sentence instead of the whole results list.
  // The text is cleared first so that the same sentence is read again.
  function announce(message) {
    if (!status) return;

    status.textContent = '';
    requestAnimationFrame(() => {
      status.textContent = message;
    });
  }

  document.addEventListener('click', () => closeAllPopovers());

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeAllPopovers({ restoreFocus: true });
    }
  });

  results.addEventListener('click', handleTriggerClick);
  results.addEventListener('focusout', handleFocusOut);

  // The address bar always names the number on screen (?n=727), so a result
  // can be bookmarked or shared. With no number it goes back to the bare page.
  function updateAddress(number) {
    const url = new URL(window.location.href);

    if (number === null) {
      url.searchParams.delete('n');
      document.title = baseTitle;
    } else {
      url.searchParams.set('n', String(number));
      document.title = `${number}: its properties — Numtax`;
    }

    window.history.replaceState(null, '', url);
  }

  async function classify(value) {
    closeAllPopovers();
    results.innerHTML = '';

    const { number, error } = parseInteger(value);

    if (error === 'invalid') {
      results.innerHTML =
        '<p class="error-msg">Please enter a non-negative integer, written with digits only.</p>';
      announce('Please enter a non-negative integer, written with digits only.');
      updateAddress(null);
      return;
    }

    if (error === 'range') {
      results.innerHTML =
        '<p class="error-msg">Number must be between 0 and 9,007,199,254,740,991 (2⁵³ − 1).</p>';
      announce('Number must be between 0 and 9,007,199,254,740,991.');
      updateAddress(null);
      return;
    }

    results.innerHTML =
      '<p class="loading">Calculating…</p>';
    announce('Calculating…');

    const setLinksReady = loadSetLinks();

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

    await setLinksReady;

    // The profile is extra context: if it ever fails, the properties above
    // are still shown.
    let profileHtml = '';

    try {
      profileHtml = buildProfile(numberProfile(number));
    } catch (error) {
      console.error('Error building the number profile:', error);
    }

    // Numbers with a page of their own (numbers/<n>/) link to it.
    const page = numbersWithPage.has(number)
      ? `<p class="results-page"><a href="numbers/${number}/">The page of ${escapeHtml(formatNumber(number))}</a>, with every property explained</p>`
      : '';

    results.innerHTML = `
      <div class="results-matches">
        ${buildMatchTags(rows, number)}
        ${page}
      </div>
      ${profileHtml}
      <details class="results-full">
        <summary>Full table</summary>
      </details>`;

    // The full table has more than a hundred rows, each with its popover:
    // it is built the first time it is opened.
    const full = results.querySelector('.results-full');

    full.addEventListener('toggle', () => {
      if (full.open && !full.dataset.built) {
        full.dataset.built = 'true';
        full.insertAdjacentHTML('beforeend', buildFullTable(rows, number));
      }
    });

    updateAddress(number);

    const matches = rows.filter(row => row.result === true).length;
    announce(
      `${formatNumber(number)} has ${matches} ` +
      `${matches === 1 ? 'property' : 'properties'}.`
    );
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    classify(input.value);
  });

  // "Try an example": a number with many properties (js/notable.js), never
  // the one that is already in the box.
  document.getElementById('example-btn')?.addEventListener('click', () => {
    const current = parseInteger(input.value).number;
    const choices = NOTABLE_NUMBERS.filter(([n]) => n !== current);
    const [number] = choices[Math.floor(Math.random() * choices.length)];

    input.value = String(number);
    classify(number);
  });

  // A link such as /index.html?n=727 classifies that number straight away.
  const requested = new URLSearchParams(window.location.search).get('n');

  if (requested !== null && /^\d+$/.test(requested)) {
    input.value = requested;
    classify(requested);
  }
});
