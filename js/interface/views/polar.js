/*
 * By default the plot is a square. With { cover: true } it fills a canvas of
 * any shape instead (used by the wide preview cards): the spiral is centred
 * and cropped by the canvas edges.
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

  // Dot sizes follow the pixel ratio so the plot looks the same on every
  // screen instead of shrinking to nearly invisible dots on dense displays.
  const dot = Math.max(1, Math.round(ratio));
  const memberDot = Math.max(2, Math.round(ratio * 1.75));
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

  // Thin out the background dots: at most about 500,000 are drawn, however
  // large the scan range is (identical to the old steps up to 2,000,000).
  const step =
    scanLimit >= 500000
      ? Math.max(4, Math.ceil(scanLimit / 500000))
      : scanLimit >= 100000
        ? 2
        : 1;

  context.fillStyle = pointColor;

  for (let n = 1; n <= scanLimit; n += step) {
    const angle = n;
    const radius = Math.sqrt(n) * scale;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);

    context.fillRect(Math.round(x), Math.round(y), dot, dot);
  }

  context.fillStyle = accent;

  for (const n of members) {
    const angle = n;
    const radius = Math.sqrt(n) * scale;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);

    context.fillRect(
      Math.round(x) - memberOffset,
      Math.round(y) - memberOffset,
      memberDot,
      memberDot
    );
  }
}