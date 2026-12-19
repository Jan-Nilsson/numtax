/*
 * Enlarged view of one visualization.
 *
 * The cards of the Visualizations page draw each picture at about 300 pixels,
 * which hides most of the structure of the polar and spiral plots. openZoom()
 * draws the same picture, with the same data, in a modal dialog that uses
 * the whole window. There is a single <dialog>, created on first use; the
 * browser provides the focus trap, the backdrop and the Escape key.
 *
 *   title, subtitle, description   text shown in the header
 *   footerHtml                     the "members in first N integers" line
 *   ratio                          width / height of the picture
 *   draw(canvas, camera)           draws the picture on the given canvas,
 *                                  for a camera when it is zoomed (see
 *                                  navigate.js); called again when the
 *                                  window is resized
 *   navigate                       how the picture zooms and pans, or
 *                                  nothing for a picture that stays as it is
 *   opener                         the element that gets the focus back
 */

import { createNavigator } from './navigate.js';

let dialog = null;
let explorer = null;
let parts = null;
let current = null;
let frame = null;

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'view-zoom';
  dialog.setAttribute('aria-labelledby', 'view-zoom-title');

  dialog.innerHTML = `
    <div class="view-zoom-panel">
      <header class="view-zoom-header">
        <div class="view-zoom-heading">
          <h2 class="view-zoom-title" id="view-zoom-title"></h2>
          <p class="view-zoom-subtitle"></p>
        </div>
        <button class="view-zoom-close" type="button" aria-label="Close enlarged view">
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
            <path d="M2 2 L10 10 M10 2 L2 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      </header>

      <div class="view-zoom-body">
        <div class="view-zoom-stage">
          <canvas class="view-zoom-canvas"></canvas>
        </div>
      </div>

      <footer class="view-zoom-footer">
        <div class="view-zoom-text">
          <p class="view-zoom-description"></p>
          <p class="view-zoom-stats"></p>
        </div>
      </footer>
    </div>
  `;

  parts = {
    title: dialog.querySelector('.view-zoom-title'),
    subtitle: dialog.querySelector('.view-zoom-subtitle'),
    close: dialog.querySelector('.view-zoom-close'),
    stage: dialog.querySelector('.view-zoom-stage'),
    canvas: dialog.querySelector('.view-zoom-canvas'),
    description: dialog.querySelector('.view-zoom-description'),
    stats: dialog.querySelector('.view-zoom-stats')
  };

  parts.close.addEventListener('click', () => dialog.close());

  // A click on the backdrop is delivered to the dialog itself; the panel fills the rest.
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    // The event is delivered after close() returns; ignore it if the dialog
    // has been opened again in the meantime.
    if (dialog.open) return;

    document.documentElement.classList.remove('view-zoom-open');

    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }

    explorer.close();
    const opener = current?.opener;
    current = null;

    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });

  window.addEventListener('resize', scheduleDraw, { passive: true });

  document.body.appendChild(dialog);
  explorer = createNavigator(parts.stage, parts.canvas, dialog.querySelector('.view-zoom-footer'));
}

function scheduleDraw() {
  if (!current || frame !== null) return;

  frame = requestAnimationFrame(() => {
    frame = null;
    if (!current) return;

    if (current.shown) {
      explorer.redraw();
      return;
    }

    // First drawing of this picture: the view starts whole.
    current.shown = true;
    const options = current;
    const draw = camera => options.draw(parts.canvas, camera);
    explorer.open(options.navigate ? { ...options.navigate, draw } : { draw });
  });
}

export function openZoom(options) {
  if (!dialog) build();

  current = { ...options, shown: false };

  parts.title.textContent = options.title;
  parts.subtitle.textContent = options.subtitle ?? '';
  parts.description.textContent = options.description ?? '';
  parts.stats.innerHTML = options.footerHtml ?? '';
  parts.stage.style.setProperty('--ratio', String(options.ratio ?? 1));

  document.documentElement.classList.add('view-zoom-open');
  dialog.showModal();

  // Draw once the dialog has been laid out, so the canvas has its final size.
  scheduleDraw();
}
