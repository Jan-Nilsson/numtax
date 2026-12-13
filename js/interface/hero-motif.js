/*
 * Decorative background of the Classify page: the prime numbers drawn on the
 * same polar plot as the Visualizations page (angle n, radius sqrt(n)).
 *
 * When the page loads the spiral draws itself once, growing outwards from the
 * centre like the plot being built number by number, and then stays still.
 * With "reduce motion" enabled it is simply drawn. It is purely visual, so it
 * is hidden from assistive technology.
 */

const LIMIT = 9000;

// Intro animation
const INTRO_MS = 1900;     // total duration
const INTRO_START = 0.3;   // share of the radius already shown at the start
const EDGE = 0.14;         // width of the soft wavefront (share of the radius)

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

/*
 * progress: share of the radius that is already drawn (1 = everything).
 * Dots near the edge of the revealed area are still fading in and slightly
 * larger, which gives the growth a soft wavefront.
 */
function draw(canvas, progress = 1) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (!width || !height) return;

  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);

  // Resizing the bitmap clears it, so only do it when the size changed.
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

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

  const frontier = progress * reach;
  const band = reach * EDGE;
  const growing = progress < 1;

  context.fillStyle = accent;

  for (const n of PRIMES) {
    const radius = Math.sqrt(n) * scale;

    // Primes are in increasing order, so so is the radius.
    if (radius > frontier) break;

    const fraction = radius / reach;
    const arrival = growing ? Math.min(1, (frontier - radius) / band) : 1;

    context.globalAlpha =
      ((light ? 0.26 : 0.32) + 0.5 * fraction) * arrival;
    context.beginPath();
    context.arc(
      cx + radius * Math.cos(n),
      cy + radius * Math.sin(n),
      (1.05 + 0.55 * fraction) * (1 + 0.8 * (1 - arrival)),
      0,
      Math.PI * 2
    );
    context.fill();
  }

  context.globalAlpha = 1;
}

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function start() {
  const host = document.querySelector('.classify-body');
  if (!host || host.querySelector('.hero-motif')) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-motif';

  // The canvas is wider than a phone or a tablet. It lives in a frame that
  // clips it: clipping the page itself does not stop mobile browsers from
  // scrolling sideways, and a canvas taller than a short page would let the
  // page scroll below its footer.
  const frame = document.createElement('div');
  frame.className = 'hero-motif-frame';
  frame.setAttribute('aria-hidden', 'true');
  frame.append(canvas);
  host.prepend(frame);

  let animation = null;

  const stop = () => {
    if (animation === null) return;
    cancelAnimationFrame(animation);
    animation = null;
  };

  // Static drawing, used after a resize or a theme change.
  const drawStill = () => {
    stop();
    animation = requestAnimationFrame(() => {
      animation = null;
      draw(canvas, 1);
    });
  };

  const play = () => {
    let begin = null;

    const step = now => {
      if (begin === null) begin = now;

      const t = Math.min(1, (now - begin) / INTRO_MS);
      const eased = 1 - Math.pow(1 - t, 3);

      draw(canvas, INTRO_START + (1 - INTRO_START) * eased);
      animation = t < 1 ? requestAnimationFrame(step) : null;
    };

    animation = requestAnimationFrame(step);
  };

  if (prefersReducedMotion()) {
    drawStill();
  } else {
    play();
  }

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
    drawStill();
  });

  new MutationObserver(drawStill).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
}

start();
