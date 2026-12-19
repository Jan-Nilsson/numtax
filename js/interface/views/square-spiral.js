import { setupCanvas, sortedMembers, lowerBound } from './canvas-utils.js';

function spiralCoordinate(n) {
  if (n <= 1) return [0, 0];

  const ring = Math.ceil((Math.sqrt(n) - 1) / 2);
  const max = (2 * ring + 1) ** 2;
  const offset = max - n;
  const side = 2 * ring;

  if (offset < side) {
    return [ring - offset, -ring];
  }

  if (offset < 2 * side) {
    return [-ring, -ring + offset - side];
  }

  if (offset < 3 * side) {
    return [-ring + offset - 2 * side, ring];
  }

  return [ring, ring - offset + 3 * side];
}

const MAX_ARC_DOTS = 50000;

function geometry(width, height, limit) {
  const radius = Math.max(1, Math.ceil((Math.sqrt(limit) - 1) / 2));
  const margin = 14;
  const cell = Math.min(
    (width - margin * 2) / (radius * 2 + 1),
    (height - margin * 2) / (radius * 2 + 1)
  );
  return { radius, margin, cell };
}

/* Distance from 0 to the interval [a, b]. */
const gap = (a, b) => (a > 0 ? a : b < 0 ? -b : 0);

/*
 * With { camera: { k, tx, ty } } (the enlarged view, zoomed) a point p of the
 * whole spiral is drawn at p·k + t, in CSS pixels: only the rings in view
 * are visited, and the dots grow with the cells.
 */
export function drawSquareSpiral(canvas, members, scanLimit, options = {}) {
  const { ctx, width, height, colors } = setupCanvas(canvas);
  const limit = Math.max(1, Number(scanLimit) || 1);
  const { margin, cell } = geometry(width, height, limit);

  const camera = options.camera;
  const k = camera ? camera.k : 1;
  const ox = camera ? camera.tx : 0;
  const oy = camera ? camera.ty : 0;
  const zoomed = k !== 1 || ox !== 0 || oy !== 0;

  const centerX = width / 2;
  const centerY = height / 2;
  const baseDot = Math.max(1, Math.min(3.4, cell * .72));
  const dot = zoomed ? Math.max(baseDot, Math.min(cell * k * .62, 14)) : baseDot;

  const included = sortedMembers(members, limit);

  // The members on the rings that reach the visible part of the spiral.
  let from = 0;
  let to = included.length;

  if (zoomed) {
    const left = (-ox / k - centerX) / cell;
    const right = ((width - ox) / k - centerX) / cell;
    const bottom = (centerY - (height - oy) / k) / cell;
    const top = (centerY + oy / k) / cell;
    const inner = Math.max(0, Math.floor(Math.max(gap(left, right), gap(bottom, top))) - 1);
    const outer = Math.ceil(Math.max(Math.abs(left), Math.abs(right), Math.abs(bottom), Math.abs(top))) + 1;
    from = lowerBound(included, inner === 0 ? 1 : (2 * inner - 1) ** 2 + 1);
    to = lowerBound(included, (2 * outer + 1) ** 2 + 1);
  }

  const lineX = Math.round(centerX * k + ox) + .5;
  const lineY = Math.round(centerY * k + oy) + .5;

  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin * k + ox, zoomed ? lineY : centerY + .5);
  ctx.lineTo((width - margin) * k + ox, zoomed ? lineY : centerY + .5);
  ctx.moveTo(zoomed ? lineX : centerX + .5, margin * k + oy);
  ctx.lineTo(zoomed ? lineX : centerX + .5, (height - margin) * k + oy);
  ctx.stroke();

  ctx.fillStyle = colors.accent;

  const position = n => {
    const [x, y] = spiralCoordinate(n);
    return [(centerX + x * cell) * k + ox, (centerY - y * cell) * k + oy];
  };
  const outside = (px, py, pad) => px < -pad || py < -pad || px > width + pad || py > height + pad;

  if (to - from > MAX_ARC_DOTS) {
    // Many members: small squares are much cheaper than one arc each.
    const size = Math.max(1, Math.min(2, dot));

    for (let i = from; i < to; i++) {
      const [px, py] = position(included[i]);
      if (zoomed && outside(px, py, size)) continue;
      ctx.fillRect(px - size / 2, py - size / 2, size, size);
    }
  } else {
    const r = Math.max(.7, dot / 2);

    for (let i = from; i < to; i++) {
      const [px, py] = position(included[i]);
      if (zoomed && outside(px, py, r)) continue;

      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = colors.muted;
  ctx.font = '10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `${included.length.toLocaleString("en-US")} members`,
    10,
    8
  );
}

/* Zoom and pan in the enlarged view, down to cells about 36 pixels wide. */
export function squareSpiralNavigation({ scanLimit }) {
  const limit = Math.max(1, Number(scanLimit) || 1);
  return {
    axes: 'xy',
    region: ({ width, height }) => ({ x0: 0, x1: width, y0: 0, y1: height }),
    maxScale: ({ width, height }) => Math.min(160, Math.max(4, 36 / geometry(width, height, limit).cell)),
    live: false
  };
}
