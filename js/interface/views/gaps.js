import {
  setupCanvas,
  plotArea,
  niceCeiling,
  drawYGrid,
  drawXLabels,
  drawEmptyMessage
} from './canvas-utils.js';

// Above this many gaps the chart keeps the largest gap per pixel column.
const MAX_GAP_POINTS = 50000;

export function drawGaps(canvas, members, scanLimit) {
  const { ctx, width, height, colors } = setupCanvas(canvas);
  const limit = Math.max(1, Number(scanLimit) || 1);

  const values = [...new Set(members)]
    .filter(n => Number.isFinite(n) && n >= 1 && n <= limit)
    .sort((a, b) => a - b);

  const gaps = values.slice(1).map(
    (n, i) => n - values[i]
  );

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

  const area = plotArea(width, height, {
    left: 44,
    right: 12,
    top: 18,
    bottom: 30
  });

  drawYGrid(
    ctx,
    area,
    maxGap,
    colors,
    value => String(Number(value.toPrecision(2))),
    4
  );

  drawXLabels(
    ctx,
    area,
    '2nd member',
    `${values.length} members`,
    colors
  );

  let series = gaps;
  const bucketed = gaps.length > MAX_GAP_POINTS;

  if (bucketed) {
    const columns = Math.max(2, Math.floor(area.w));
    const size = gaps.length / columns;

    series = new Array(columns);

    for (let column = 0; column < columns; column++) {
      const from = Math.floor(column * size);
      const to = Math.min(gaps.length, Math.max(from + 1, Math.floor((column + 1) * size)));
      let largest = 0;

      for (let i = from; i < to; i++) {
        if (gaps[i] > largest) largest = gaps[i];
      }

      series[column] = largest;
    }
  }

  ctx.save();
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1.4;
  ctx.beginPath();

  series.forEach((gap, i) => {
    const x = area.x +
      (series.length === 1 ? .5 : i / (series.length - 1)) * area.w;
    const y = area.y + area.h - gap / maxGap * area.h;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  if (!bucketed) {
    const radius = series.length > area.w ? 1.5 : 2.4;

    series.forEach((gap, i) => {
      const x = area.x +
        (series.length === 1 ? .5 : i / (series.length - 1)) * area.w;
      const y = area.y + area.h - gap / maxGap * area.h;

      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}