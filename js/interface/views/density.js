import {
  setupCanvas,
  plotArea,
  niceCeiling,
  drawYGrid,
  drawXLabels,
  drawEmptyMessage,
  sortedMembers,
  lowerBound
} from './canvas-utils.js';

const MARGINS = { left: 48, right: 12, top: 18, bottom: 30 };

/* Proportion (in %) of the integers 1..n that are members. */
const densityAt = (values, n) => lowerBound(values, n + 1) / n * 100;

/* The highest point of the whole chart, drawn with one sample per pixel
   column; the zoomed chart keeps this vertical scale. */
function wholeChart(values, limit, samples) {
  const points = [];
  let memberIndex = 0;
  let maxDensity = 0;

  for (let i = 0; i < samples; i++) {
    const n = Math.max(
      1,
      Math.round(1 + i / (samples - 1) * (limit - 1))
    );

    while (
      memberIndex < values.length &&
      values[memberIndex] <= n
    ) {
      memberIndex++;
    }

    const density = memberIndex / n * 100;
    points.push({ n, density });
    maxDensity = Math.max(maxDensity, density);
  }

  return { points, maxY: niceCeiling(maxDensity * 1.12 || 1) };
}

/*
 * With { camera: { k, tx } } (the enlarged view, zoomed) the axes keep their
 * place and the chart is sampled again over the visible integers: a point at
 * x of the whole chart is drawn at x·k + tx (CSS pixels).
 */
export function drawDensity(canvas, members, scanLimit, options = {}) {
  const { ctx, width, height, colors } = setupCanvas(canvas);
  const limit = Math.max(1, Math.floor(Number(scanLimit) || 1));

  const values = sortedMembers(members, limit);

  if (!values.length) {
    drawEmptyMessage(
      ctx,
      width,
      height,
      'No members in this range',
      colors
    );
    return;
  }

  const area = plotArea(width, height, MARGINS);
  const samples = Math.max(2, Math.floor(area.w));
  const whole = wholeChart(values, limit, samples);
  const maxY = whole.maxY;

  drawYGrid(
    ctx,
    area,
    maxY,
    colors,
    value => `${Number(value.toPrecision(2))}%`,
    4
  );

  const camera = options.camera;
  const k = camera ? camera.k : 1;
  const ox = camera ? camera.tx : 0;
  const zoomed = k !== 1 || ox !== 0;

  let points = whole.points;
  let first = 1;
  let last = limit;

  if (zoomed) {
    const nAt = x => 1 + ((x - ox) / k - area.x) / area.w * (limit - 1);
    first = Math.max(1, nAt(area.x));
    last = Math.min(limit, nAt(area.x + area.w));
    points = [];

    for (let i = 0; i < samples; i++) {
      const n = Math.max(1, Math.round(first + i / (samples - 1) * (last - first)));
      points.push({ n, density: densityAt(values, n) });
    }
  }

  drawXLabels(
    ctx,
    area,
    zoomed ? Math.round(first).toLocaleString("en-US") : '1',
    zoomed ? Math.round(last).toLocaleString("en-US") : limit.toLocaleString("en-US"),
    colors
  );

  ctx.save();

  if (zoomed) {
    ctx.beginPath();
    ctx.rect(area.x - 2, area.y - 2, area.w + 4, area.h + 4);
    ctx.clip();
  }

  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();

  points.forEach((point, i) => {
    const x = area.x + i / (points.length - 1) * area.w;
    const y = area.y + area.h - point.density / maxY * area.h;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();
  ctx.restore();
}

/* The chart zooms horizontally, down to about 6 pixels per integer. */
export function densityNavigation({ scanLimit }) {
  const limit = Math.max(1, Math.floor(Number(scanLimit) || 1));
  return {
    axes: 'x',
    region: ({ width, height }) => {
      const area = plotArea(width, height, MARGINS);
      return { x0: area.x, x1: area.x + area.w, y0: area.y, y1: area.y + area.h };
    },
    maxScale: ({ width, height }) => Math.min(20000, Math.max(4, 6 * (limit - 1) / plotArea(width, height, MARGINS).w)),
    live: true
  };
}
