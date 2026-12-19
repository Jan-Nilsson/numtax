/*
 * Zoom and pan for the enlarged visualizations.
 *
 * A view that can be explored describes itself with
 *
 *   axes      'xy' for the pictures (polar plot, square spiral), 'x' for the
 *             charts, which zoom along their horizontal axis only
 *   region    ({ width, height }) → { x0, x1, y0, y1 }: the part of the
 *             canvas that zooms, in CSS pixels; it stays covered at any zoom,
 *             so the picture can never be dragged out of sight
 *   maxScale  ({ width, height }) → the largest magnification
 *   live      true when the view is cheap enough to draw on every frame
 *   draw      (camera) → draws the view for the camera { k, tx, ty, axes }:
 *             a point p of the whole picture appears at p·k + t (along an
 *             axis that does not zoom, the scale is 1 and the shift 0)
 *
 * Drawing a large picture again on every frame of a gesture would be too
 * slow (the polar plot can hold half a million dots), so unless the view is
 * live, the last sharp drawing is moved and scaled while the view moves, and
 * the view is drawn sharp again as soon as it stops.
 */

const STEP = 1.5;
const IDLE = 120;
const RESHARPEN = 1.8;
const PAN_KEY = 80;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/* The buttons go into `bar` (by default the stage itself, over the picture). */
export function createNavigator(stage, canvas, bar = stage) {
  let config = null;
  let navigable = false;
  let cam = { k: 1, tx: 0, ty: 0 };
  let destination = null;
  let snapshot = null;
  let snapshotCam = null;
  let frame = 0;
  let animation = 0;
  let idleTimer = 0;
  let hintTimer = 0;
  let lastTap = null;
  const pointers = new Map();
  let gesture = null;

  const controls = document.createElement('div');
  controls.className = 'view-nav';
  controls.hidden = true;
  controls.innerHTML = `
    <button type="button" class="view-nav-btn" data-nav="out" aria-label="Zoom out" title="Zoom out">−</button>
    <button type="button" class="view-nav-btn" data-nav="in" aria-label="Zoom in" title="Zoom in">+</button>
    <button type="button" class="view-nav-btn view-nav-fit" data-nav="fit" aria-label="Show the whole picture" title="Show the whole picture">Fit</button>`;
  const hint = document.createElement('p');
  hint.className = 'view-nav-hint';
  hint.setAttribute('aria-hidden', 'true');
  bar.append(controls);
  stage.append(hint);

  const buttons = {
    out: controls.querySelector('[data-nav="out"]'),
    in: controls.querySelector('[data-nav="in"]'),
    fit: controls.querySelector('[data-nav="fit"]')
  };

  const size = () => ({ width: canvas.clientWidth || 600, height: canvas.clientHeight || 600 });
  const region = () => config.region(size());
  const maxScale = () => Math.max(1, config.maxScale(size()));
  const twoD = () => config.axes === 'xy';
  const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  /* The camera brought inside its bounds: never smaller than the whole
     picture, and never leaving part of the zooming region uncovered. */
  function bounded({ k, tx, ty }) {
    const r = region();
    const scale = clamp(k, 1, maxScale());
    return {
      k: scale,
      tx: clamp(tx, r.x1 * (1 - scale), r.x0 * (1 - scale)),
      ty: twoD() ? clamp(ty, r.y1 * (1 - scale), r.y0 * (1 - scale)) : 0
    };
  }

  /* Zoom by a factor around the point (px, py) of the canvas. */
  function zoomedAround(base, px, py, factor) {
    const k = clamp(base.k * factor, 1, maxScale());
    const s = k / base.k;
    return { k, tx: px - (px - base.tx) * s, ty: twoD() ? py - (py - base.ty) * s : 0 };
  }

  function updateButtons() {
    if (!navigable) return;
    buttons.out.disabled = cam.k <= 1.0001;
    buttons.fit.disabled = cam.k <= 1.0001;
    buttons.in.disabled = cam.k >= maxScale() * 0.999;
  }

  /* Sharp drawing, kept as the picture that moves during the next gesture. */
  function sharp() {
    clearTimeout(idleTimer);
    idleTimer = 0;
    if (!config) return;
    config.draw({ ...cam, axes: config.axes });
    updateButtons();
    if (config.live) return;
    snapshot ??= document.createElement('canvas');
    if (snapshot.width !== canvas.width || snapshot.height !== canvas.height) {
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
    }
    const context = snapshot.getContext?.('2d');
    if (!context) { snapshotCam = null; return; }
    context.clearRect(0, 0, snapshot.width, snapshot.height);
    context.drawImage(canvas, 0, 0);
    snapshotCam = { ...cam };
  }

  /* Quick frame: the last sharp picture, moved and scaled to the camera. */
  function quick() {
    const context = canvas.getContext?.('2d');
    const s = snapshotCam ? cam.k / snapshotCam.k : 1;
    if (!context || !snapshotCam || snapshot.width !== canvas.width || snapshot.height !== canvas.height
      || s > RESHARPEN || s < 1 / RESHARPEN) {
      sharp();
      return;
    }
    const d = canvas.width / (canvas.clientWidth || canvas.width);
    const sy = twoD() ? s : 1;
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(s, 0, 0, sy, (cam.tx - snapshotCam.tx * s) * d, (cam.ty - snapshotCam.ty * sy) * d);
    context.drawImage(snapshot, 0, 0);
    context.restore();
    updateButtons();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(sharp, IDLE);
  }

  function paint() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!config) return;
      if (config.live) sharp();
      else quick();
    });
  }

  function setCamera(next) {
    cam = bounded(next);
    paint();
  }

  function stopAnimation() {
    window.cancelAnimationFrame?.(animation);
    animation = 0;
    destination = null;
  }

  /* Animated move, timed on the clock of the animation frames alone. */
  function animateTo(goal) {
    stopAnimation();
    const target = bounded(goal);
    if (reducedMotion()) { setCamera(target); return; }
    const from = { ...cam };
    const duration = 220;
    let start = null;
    const step = (now) => {
      if (start === null) start = now;
      const t = clamp((now - start) / duration, 0, 1);
      const e = 1 - (1 - t) ** 3;
      cam = {
        k: from.k * (target.k / from.k) ** e,
        tx: from.tx + (target.tx - from.tx) * e,
        ty: from.ty + (target.ty - from.ty) * e
      };
      if (config.live) sharp(); else quick();
      if (t < 1) animation = requestAnimationFrame(step);
      else { animation = 0; destination = null; cam = target; }
    };
    destination = target;
    animation = requestAnimationFrame(step);
  }

  /* The buttons and keys zoom around the middle of the region; a step taken
     while the previous one is still moving starts from where that one is
     going, so quick clicks add up. */
  function zoomStep(factor) {
    const r = region();
    const base = destination ?? cam;
    animateTo(zoomedAround(base, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, factor));
  }

  function fit() {
    animateTo({ k: 1, tx: 0, ty: 0 });
  }

  function flash(text, ms = 3200) {
    hint.textContent = text;
    hint.classList.add('is-visible');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => hint.classList.remove('is-visible'), ms);
  }

  const local = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-nav]');
    if (!button || !navigable) return;
    const action = button.dataset.nav;
    if (action === 'in') zoomStep(STEP);
    else if (action === 'out') zoomStep(1 / STEP);
    else fit();
  });

  stage.addEventListener('pointerdown', (event) => {
    if (!navigable || event.target.closest?.('.view-nav')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    try { stage.setPointerCapture?.(event.pointerId); } catch { /* not capturable */ }
    stopAnimation();
    const p = local(event);
    pointers.set(event.pointerId, p);
    if (pointers.size === 1) {
      gesture = { type: 'pan', x0: p.x, y0: p.y, cam: { ...cam }, moved: false };
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      gesture = {
        type: 'pinch', cam: { ...cam }, d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2
      };
    }
  });

  stage.addEventListener('pointermove', (event) => {
    if (!navigable || !gesture || !pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, local(event));
    if (gesture.type === 'pan') {
      const p = pointers.get(event.pointerId);
      const dx = p.x - gesture.x0;
      const dy = p.y - gesture.y0;
      if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
      gesture.moved = true;
      stage.classList.add('is-dragging');
      setCamera({ k: gesture.cam.k, tx: gesture.cam.tx + dx, ty: gesture.cam.ty + dy });
    } else if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const z = zoomedAround(gesture.cam, gesture.mx, gesture.my, d / gesture.d);
      setCamera({ k: z.k, tx: z.tx + (mx - gesture.mx), ty: z.ty + (my - gesture.my) });
    }
  });

  function release(event) {
    if (!pointers.has(event.pointerId)) return;
    const p = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    stage.classList.remove('is-dragging');
    // Double tap on a touch screen zooms in, like a double click.
    if (gesture?.type === 'pan' && !gesture.moved && event.pointerType === 'touch' && event.type === 'pointerup') {
      const now = event.timeStamp || 0;
      if (lastTap && now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
        animateTo(zoomedAround(cam, p.x, p.y, 2));
        lastTap = null;
      } else {
        lastTap = { t: now, x: p.x, y: p.y };
      }
    }
    if (pointers.size === 1) {
      const [q] = [...pointers.values()];
      gesture = { type: 'pan', x0: q.x, y0: q.y, cam: { ...cam }, moved: true };
    } else if (!pointers.size) {
      gesture = null;
    }
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  stage.addEventListener('dblclick', (event) => {
    if (!navigable || event.target.closest?.('.view-nav')) return;
    const p = local(event);
    animateTo(zoomedAround(cam, p.x, p.y, 2));
  });

  stage.addEventListener('wheel', (event) => {
    if (!navigable || event.target.closest?.('.view-nav')) return;
    event.preventDefault();
    stopAnimation();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    const pinch = event.ctrlKey || event.metaKey;
    if (!pinch && Math.abs(dx) > Math.abs(dy)) {
      setCamera({ ...cam, tx: cam.tx - dx });
      return;
    }
    // Trackpads send many small steps, a mouse wheel few large ones.
    const rate = Math.abs(dy) >= 40 ? 0.0022 : pinch ? 0.012 : 0.005;
    const p = local(event);
    setCamera(zoomedAround(cam, p.x, p.y, Math.exp(-dy * rate)));
  }, { passive: false });

  // Safari reports trackpad pinches as gesture events, not as Ctrl + wheel.
  let gestureScale = 1;
  stage.addEventListener('gesturestart', (event) => {
    if (!navigable || pointers.size >= 2) return;
    event.preventDefault();
    gestureScale = 1;
  });
  stage.addEventListener('gesturechange', (event) => {
    if (!navigable || pointers.size >= 2) return;
    event.preventDefault();
    const p = local(event);
    setCamera(zoomedAround(cam, p.x, p.y, event.scale / gestureScale));
    gestureScale = event.scale;
  });

  stage.addEventListener('keydown', (event) => {
    if (!navigable || event.target !== stage || event.altKey || event.ctrlKey || event.metaKey) return;
    const pan = (dx, dy) => { stopAnimation(); setCamera({ ...cam, tx: cam.tx + dx, ty: cam.ty + dy }); };
    const actions = {
      '+': () => zoomStep(STEP), '=': () => zoomStep(STEP),
      '-': () => zoomStep(1 / STEP), '_': () => zoomStep(1 / STEP),
      '0': fit,
      ArrowLeft: () => pan(PAN_KEY, 0), ArrowRight: () => pan(-PAN_KEY, 0),
      ArrowUp: () => pan(0, PAN_KEY), ArrowDown: () => pan(0, -PAN_KEY)
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  });

  return {
    /* Shows a view; with no axes it is drawn as it is, without navigation. */
    open(next) {
      stopAnimation();
      clearTimeout(idleTimer);
      navigable = Boolean(next.axes);
      config = navigable ? next : { ...next, live: true };
      cam = { k: 1, tx: 0, ty: 0 };
      snapshotCam = null;
      controls.hidden = !navigable;
      stage.classList.toggle('is-navigable', navigable);
      if (navigable) {
        stage.tabIndex = 0;
        stage.setAttribute('aria-label', 'Picture. Drag to move it, use the plus and minus keys to zoom, 0 to see all of it.');
        const coarse = !!window.matchMedia?.('(pointer: coarse)')?.matches;
        flash(coarse ? 'Drag to move · pinch to zoom' : 'Drag to move · scroll to zoom · double-click to zoom in');
      } else {
        stage.removeAttribute('tabindex');
        stage.removeAttribute('aria-label');
        hint.classList.remove('is-visible');
      }
      sharp();
    },
    /* Draws again at the present camera, after the size of the stage changed. */
    redraw() {
      if (!config) return;
      stopAnimation();
      if (navigable) cam = bounded(cam);
      sharp();
    },
    close() {
      stopAnimation();
      clearTimeout(idleTimer);
      clearTimeout(hintTimer);
      window.cancelAnimationFrame?.(frame);
      frame = 0;
      config = null;
      navigable = false;
      pointers.clear();
      gesture = null;
    },
    get camera() { return { ...cam }; }
  };
}
