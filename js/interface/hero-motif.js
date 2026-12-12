/*
 * Decorative background of the Classify page: the prime numbers drawn on the
 * same polar plot as the Visualizations page (angle n, radius sqrt(n)).
 * It is purely visual, so it is hidden from assistive technology and drawn
 * once (again on resize or when the colour theme changes).
 */

const LIMIT = 9000;

function primesUpTo(limit) {
  const composite = new Uint8Array(limit + 1);
  const primes = [];

  for (let n = 2; n <= limit; n += 1) {
    if (composite[n]) continue;
    primes.push(n);
    for (let multiple = n * n; multiple <= limit; multiple += n) {
      composite[multiple] = 1;
    }
  }

  return primes;
}

const PRIMES = primesUpTo(LIMIT);

function draw(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (!width || !height) return;

  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);

  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#4fc3f7';
  const light = document.documentElement.dataset.theme === 'light';

  const cx = width / 2;
  const cy = height * 0.4;
  const reach = Math.min(width / 2, height * 0.5) * 0.98;
  const scale = reach / Math.sqrt(LIMIT);

  context.fillStyle = accent;

  for (const n of PRIMES) {
    const radius = Math.sqrt(n) * scale;
    const fraction = radius / reach;

    context.globalAlpha = (light ? 0.26 : 0.32) + 0.5 * fraction;
    context.beginPath();
    context.arc(
      cx + radius * Math.cos(n),
      cy + radius * Math.sin(n),
      1.05 + 0.55 * fraction,
      0,
      Math.PI * 2
    );
    context.fill();
  }

  context.globalAlpha = 1;
}

function start() {
  const host = document.querySelector('.classify-body');
  if (!host || host.querySelector('.hero-motif')) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-motif';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);

  let frame = null;
  const schedule = () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      draw(canvas);
    });
  };

  schedule();

  // The spiral frames the empty landing page. Once there are results (or a
  // loading message or an error) it fades out so that it never competes with
  // the tags and tables.
  const results = document.getElementById('results');

  if (results) {
    const syncResults = () => {
      host.classList.toggle('has-results', results.childElementCount > 0);
    };

    syncResults();
    new MutationObserver(syncResults).observe(results, { childList: true });
  }

  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    // Mobile browsers fire resize while the address bar moves: ignore
    // height-only changes.
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    schedule();
  });

  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
}

start();
