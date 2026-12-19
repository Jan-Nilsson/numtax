import {
  setupCanvas,
  plotArea,
  niceCeiling,
  drawYGrid,
  drawXLabels,
  drawEmptyMessage,
  sortedMembers,
  ordinal
} from './canvas-utils.js';

// Above this many gaps the chart keeps the largest gap per pixel column.
const MAX_GAP_POINTS = 50000;
const MARGINS = { left: 44, right: 12, top: 18, bottom: 30 };

const GAPS = new WeakMap();

function gapsOf(values) {
  let gaps = GAPS.get(values);

  if (!gaps) {
    gaps = values.slice(1).map((n, i) => n - values[i]);
    GAPS.set(values, gaps);
  }

  return gaps;
}

/*
 * With { camera: { k, tx } } (the enlarged view, zoomed) the axes keep their
 * place and the gaps spread horizontally: a point at x of the whole chart is
 * drawn at x·k + tx (CSS pixels). The vertical scale stays that of the whole
 * chart, so that heights can be compared while moving.
 */
export function drawGaps(canvas, members, scanLimit, options = {}) {
  const { ctx, width, height, colors } = setupCanvas(canvas);
  const limit = Math.max(1, Number(scanLimit) || 1);

  const values = sortedMembers(members, limit);
  const gaps = gapsOf(values);

  if (!gaps.length) {
    drawEmptyMessage(
      ctx,
      width,
      height,
      'Need at least two members to show gaps',
      colors
    );
    return;
  }

  const maxGap = niceCeiling(
    gaps.reduce((max, value) => Math.max(max, value), 0) * 1.12
  );

  const area = plotArea(width, height, MARGINS);

  drawYGrid(
    ctx,
    area,
    maxGap,
    colors,
    value => String(Number(value.toPrecision(2))),
    4
  );

  const camera = options.camera;
  const k = camera ? camera.k : 1;
  const ox = camera ? camera.tx : 0;
  const zoomed = k !== 1 || ox !== 0;

  // Gap i (from 0) ends at the (i + 2)th member.
  const last = gaps.length - 1;
  const xOf = i => (area.x + (last === 0 ? .5 : i / last) * area.w) * k + ox;
  const indexAt = x => ((x - ox) / k - area.x) / area.w * last;
  const from = zoomed ? Math.max(0, Math.floor(indexAt(area.x))) : 0;
  const to = zoomed ? Math.min(last, Math.ceil(indexAt(area.x + area.w))) : last;

  drawXLabels(
    ctx,
    area,
    zoomed ? `${ordinal(from + 2)} member` : '2nd member',
    zoomed ? `${ordinal(to + 2)} member` : `${values.length} members`,
    colors
  );

  const count = to - from + 1;
  const bucketed = count > MAX_GAP_POINTS;
  let points;

  if (bucketed) {
    const columns = Math.max(2, Math.floor(area.w));
    const size = count / columns;

    points = new Array(columns);

    for (let column = 0; column < columns; column++) {
      const start = from + Math.floor(column * size);
      const end = Math.min(to + 1, Math.max(start + 1, from + Math.floor((column + 1) * size)));
      let largest = 0;

      for (let i = start; i < end; i++) {
        if (gaps[i] > largest) largest = gaps[i];
      }

      points[column] = [area.x + column / (columns - 1) * area.w, largest];
    }
  } else {
    points = [];

    for (let i = from; i <= to; i++) {
      points.push([xOf(i), gaps[i]]);
    }
  }

  ctx.save();

  if (zoomed) {
    ctx.beginPath();
    ctx.rect(area.x - 3, area.y - 3, area.w + 6, area.h + 6);
    ctx.clip();
  }

  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1.4;
  ctx.beginPath();

  points.forEach(([x, gap], i) => {
    const y = area.y + area.h - gap / maxGap * area.h;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  if (!bucketed) {
    const radius = count > area.w ? 1.5 : 2.4;

    ctx.fillStyle = colors.accent;

    points.forEach(([x, gap]) => {
      const y = area.y + area.h - gap / maxGap * area.h;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/* The chart zooms horizontally, down to about 16 pixels per gap. */
export function gapsNavigation({ members, scanLimit }) {
  const count = Math.max(1, sortedMembers(members, Math.max(1, Number(scanLimit) || 1)).length - 2);
  return {
    axes: 'x',
    region: ({ width, height }) => {
      const area = plotArea(width, height, MARGINS);
      return { x0: area.x, x1: area.x + area.w, y0: area.y, y1: area.y + area.h };
    },
    maxScale: ({ width, height }) => Math.min(20000, Math.max(4, 16 * count / plotArea(width, height, MARGINS).w)),
    live: true
  };
}
