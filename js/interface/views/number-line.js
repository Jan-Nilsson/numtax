import { sortedMembers, lowerBound, integerTicks } from './canvas-utils.js';

/*
 * With { camera: { k, tx } } (the enlarged view, zoomed) the axis keeps its
 * place and the integers spread along it: a point at x of the whole line is
 * drawn at x·k + tx (CSS pixels), and the labels follow the visible range.
 */
export function drawNumberLine(canvas, members, scanLimit, options = {}) {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.floor(canvas.clientWidth * ratio);
  const height = Math.floor(canvas.clientHeight * ratio);

  if (!width || !height) return;

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#888';
  const axisColor = styles.getPropertyValue('--border').trim() || 'rgba(128,128,128,.5)';
  const textColor = styles.getPropertyValue('--fg-muted').trim() || 'rgba(128,128,128,.9)';

  const left = 22 * ratio;
  const right = width - 16 * ratio;
  const axisY = height * 0.52;
  const span = right - left;

  const camera = options.camera;
  const k = camera ? camera.k : 1;
  const ox = camera ? camera.tx * ratio : 0;
  const zoomed = k !== 1 || ox !== 0;

  context.clearRect(0, 0, width, height);
  context.lineWidth = ratio;
  context.strokeStyle = axisColor;

  context.beginPath();
  context.moveTo(left, axisY);
  context.lineTo(right, axisY);
  context.stroke();

  context.font = `${10 * ratio}px "IBM Plex Mono", monospace`;
  context.fillStyle = textColor;

  if (!zoomed) {
    const tickRatios = [0, 0.25, 0.5, 0.75, 1];

    tickRatios.forEach((fraction, index) => {
      const x = left + span * fraction;
      const value = Math.round(1 + (scanLimit - 1) * fraction);

      context.beginPath();
      context.moveTo(x, axisY - 4 * ratio);
      context.lineTo(x, axisY + 4 * ratio);
      context.stroke();

      context.textAlign = index === 0
        ? 'left'
        : index === tickRatios.length - 1
          ? 'right'
          : 'center';

      context.fillText(value.toLocaleString("en-US"), x, axisY + 22 * ratio);
    });

    context.strokeStyle = accent;
    context.lineWidth = ratio;
    context.beginPath();

    for (const n of members) {
      const x = left + ((n - 1) / Math.max(1, scanLimit - 1)) * span;
      context.moveTo(x, axisY - 7 * ratio);
      context.lineTo(x, axisY + 7 * ratio);
    }

    context.stroke();
    return;
  }

  const unit = span / Math.max(1, scanLimit - 1);
  const xOf = n => (left + (n - 1) * unit) * k + ox;
  const nAt = x => 1 + ((x - ox) / k - left) / unit;
  const first = Math.max(1, nAt(left));
  const last = Math.min(scanLimit, nAt(right));

  // Labels at round values of the visible range, kept inside the axis.
  context.textAlign = 'center';

  for (const value of integerTicks(first, last, 4)) {
    const x = xOf(value);
    const text = value.toLocaleString("en-US");
    const half = context.measureText(text).width / 2;

    context.beginPath();
    context.moveTo(x, axisY - 4 * ratio);
    context.lineTo(x, axisY + 4 * ratio);
    context.stroke();
    context.fillText(text, Math.min(Math.max(x, left + half), right - half), axisY + 22 * ratio);
  }

  // The members in view; when there are more than pixels, one line per
  // column of pixels that holds at least one.
  const values = sortedMembers(members, scanLimit);
  const from = lowerBound(values, Math.floor(first));
  const to = lowerBound(values, Math.ceil(last) + 1);

  context.save();
  context.beginPath();
  context.rect(left - ratio, 0, span + 2 * ratio, height);
  context.clip();
  context.strokeStyle = accent;
  context.lineWidth = ratio;
  context.beginPath();

  if (to - from > 2 * span) {
    const columns = new Uint8Array(Math.ceil(span) + 3);

    for (let i = from; i < to; i++) {
      columns[Math.round(xOf(values[i]) - left) + 1] = 1;
    }

    columns.forEach((on, column) => {
      if (!on) return;
      const x = left + column - 1 + .5;
      context.moveTo(x, axisY - 7 * ratio);
      context.lineTo(x, axisY + 7 * ratio);
    });
  } else {
    for (let i = from; i < to; i++) {
      const x = xOf(values[i]);
      context.moveTo(x, axisY - 7 * ratio);
      context.lineTo(x, axisY + 7 * ratio);
    }
  }

  context.stroke();
  context.restore();
}

/* The line zooms along its length, down to about 24 pixels per integer. */
export function numberLineNavigation({ scanLimit }) {
  return {
    axes: 'x',
    region: ({ width, height }) => ({ x0: 22, x1: width - 16, y0: 0, y1: height }),
    maxScale: ({ width }) => Math.min(20000, Math.max(4, 24 * (scanLimit - 1) / Math.max(1, width - 38))),
    live: true
  };
}
