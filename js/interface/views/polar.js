import { sortedMembers, lowerBound } from './canvas-utils.js';

/*
 * By default the plot is a square. With { cover: true } it fills a canvas of
 * any shape instead (used by the wide preview cards): the spiral is centred
 * and cropped by the canvas edges.
 *
 * With { camera: { k, tx, ty } } (the enlarged view, zoomed) a point p of the
 * whole plot is drawn at p·k + t, in CSS pixels; only the dots in view are
 * drawn, and they grow a little with the zoom.
 */
export function drawPolar(canvas, members, scanLimit, options = {}) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.offsetWidth * ratio;
  const cover = Boolean(options.cover) && canvas.offsetHeight > 0;
  const height = cover ? canvas.offsetHeight * ratio : width;

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  const cx = width / 2;
  const cy = height / 2;
  const reach = cover ? Math.max(width, height) / 2 : width / 2;
  const scale = (reach - 6) / Math.sqrt(scanLimit);

  const camera = options.camera;
  const k = camera ? camera.k : 1;
  const ox = camera ? camera.tx * ratio : 0;
  const oy = camera ? camera.ty * ratio : 0;
  const zoomed = k !== 1 || ox !== 0 || oy !== 0;

  // Dot sizes follow the pixel ratio so the plot looks the same on every
  // screen instead of shrinking to nearly invisible dots on dense displays.
  const grow = zoomed ? Math.min(3, k ** 0.4) : 1;
  const dot = Math.max(1, Math.round(ratio * grow));
  const memberDot = Math.max(2, Math.round(ratio * 1.75 * grow));
  const memberOffset = Math.floor(memberDot / 2);

  context.clearRect(0, 0, width, height);

  const theme = document.documentElement.dataset.theme;
  const pointColor =
    theme === 'light'
      ? 'rgba(0,0,0,0.12)'
      : 'rgba(255,255,255,0.06)';

  const accent = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent')
    .trim();

  // Zoomed in, only the integers whose radius reaches the visible part of
  // the plot are considered.
  let first = 1;
  let last = scanLimit;

  if (zoomed) {
    const x0 = -ox / k;
    const x1 = (width - ox) / k;
    const y0 = -oy / k;
    const y1 = (height - oy) / k;
    const near = Math.hypot(Math.min(Math.max(cx, x0), x1) - cx, Math.min(Math.max(cy, y0), y1) - cy);
    const far = Math.max(
      Math.hypot(x0 - cx, y0 - cy), Math.hypot(x1 - cx, y0 - cy),
      Math.hypot(x0 - cx, y1 - cy), Math.hypot(x1 - cx, y1 - cy)
    );
    first = Math.max(1, Math.floor((Math.max(0, near - memberDot) / scale) ** 2));
    last = Math.min(scanLimit, Math.ceil(((far + memberDot) / scale) ** 2));
  }

  // Thin out the background dots: at most about 500,000 are drawn, however
  // large the scan range is (identical to the old steps up to 2,000,000).
  const band = last - first + 1;
  const step = zoomed
    ? Math.max(1, Math.ceil(band / 500000))
    : scanLimit >= 500000
      ? Math.max(4, Math.ceil(scanLimit / 500000))
      : scanLimit >= 100000
        ? 2
        : 1;

  context.fillStyle = pointColor;

  for (let n = first; n <= last; n += step) {
    const angle = n;
    const radius = Math.sqrt(n) * scale;
    const x = (cx + radius * Math.cos(angle)) * k + ox;
    const y = (cy + radius * Math.sin(angle)) * k + oy;

    if (zoomed && (x < -dot || y < -dot || x > width || y > height)) continue;
    context.fillRect(Math.round(x), Math.round(y), dot, dot);
  }

  context.fillStyle = accent;

  const list = zoomed ? sortedMembers(members, scanLimit) : members;
  const from = zoomed ? lowerBound(list, first) : 0;

  for (let i = from; i < list.length; i++) {
    const n = list[i];
    if (zoomed && n > last) break;

    const angle = n;
    const radius = Math.sqrt(n) * scale;
    const x = (cx + radius * Math.cos(angle)) * k + ox;
    const y = (cy + radius * Math.sin(angle)) * k + oy;

    if (zoomed && (x < -memberDot || y < -memberDot || x > width + memberDot || y > height + memberDot)) continue;
    context.fillRect(
      Math.round(x) - memberOffset,
      Math.round(y) - memberOffset,
      memberDot,
      memberDot
    );
  }
}

/* Zoom and pan in the enlarged view: the whole canvas zooms. */
export function polarNavigation({ scanLimit }) {
  return {
    axes: 'xy',
    region: ({ width, height }) => ({ x0: 0, x1: width, y0: 0, y1: height }),
    maxScale: () => Math.min(64, Math.max(8, Math.sqrt(scanLimit) / 20)),
    live: false
  };
}
