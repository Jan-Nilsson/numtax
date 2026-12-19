// Zoom and pan of the enlarged visualizations (js/interface/views/navigate.js).
// jsdom has no layout and no 2D canvas, so the test checks the camera that
// the views are asked to draw, not the pixels.
import { loadPage, ok, done, sleep } from "./setup.mjs";

const w = await loadPage("views.html", { script: "js/interface/views/navigate.js" });
const { createNavigator } = await import("../../js/interface/views/navigate.js");
const d = w.document;

const stage = d.createElement("div");
const canvas = d.createElement("canvas");
stage.append(canvas);
d.body.append(stage);

const navigator = createNavigator(stage, canvas);
const drawn = [];
const last = () => drawn[drawn.length - 1];
const button = (name) => stage.querySelector(`[data-nav="${name}"]`);
const press = (key) => stage.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true }));
const pointer = (type, x, y) => stage.dispatchEvent(new w.MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true }));

// The canvas falls back to 600 × 600 pixels without layout.
navigator.open({
  axes: "xy",
  region: ({ width, height }) => ({ x0: 0, x1: width, y0: 0, y1: height }),
  maxScale: () => 8,
  live: true,
  draw: (camera) => drawn.push(camera)
});

ok(drawn.length === 1 && last().k === 1 && last().tx === 0 && last().ty === 0, "the view opens whole");
ok(!stage.querySelector(".view-nav").hidden, "the zoom buttons are shown");
ok(button("out").disabled && button("fit").disabled && !button("in").disabled, "only zooming in is possible at first");
ok(stage.tabIndex === 0 && stage.getAttribute("aria-label"), "the picture can take the keyboard focus and is named");

button("in").click();
button("in").click();
await sleep(400);
ok(Math.abs(last().k - 2.25) < 1e-9, `two quick clicks add up (${last().k})`);
ok(Math.abs(last().tx - -375) < 1e-6 && Math.abs(last().ty - -375) < 1e-6, "the buttons zoom around the middle");
ok(!button("out").disabled && !button("fit").disabled, "zooming out is possible once zoomed in");

pointer("pointerdown", 300, 300);
pointer("pointermove", 5300, 5300);
pointer("pointerup", 5300, 5300);
await sleep(60);
ok(last().tx === 0 && last().ty === 0, "dragging stops at the top-left edge of the picture");

pointer("pointerdown", 300, 300);
pointer("pointermove", -5000, -5000);
pointer("pointerup", -5000, -5000);
await sleep(60);
ok(Math.abs(last().tx - 600 * (1 - 2.25)) < 1e-6 && Math.abs(last().ty - 600 * (1 - 2.25)) < 1e-6,
  "dragging stops at the bottom-right edge of the picture");

for (let i = 0; i < 12; i++) button("in").click();
await sleep(400);
ok(last().k === 8 && button("in").disabled, "zooming in stops at the largest scale");

stage.dispatchEvent(new w.WheelEvent("wheel", { deltaY: 2000, clientX: 100, clientY: 100, bubbles: true, cancelable: true }));
await sleep(60);
ok(last().k === 1 && last().tx === 0 && last().ty === 0, "the wheel cannot zoom out past the whole picture");

stage.dispatchEvent(new w.WheelEvent("wheel", { deltaY: -100, clientX: 0, clientY: 0, bubbles: true, cancelable: true }));
await sleep(60);
ok(last().k > 1 && last().tx === 0 && last().ty === 0, "the wheel zooms around the pointer");

press("0");
await sleep(400);
ok(last().k === 1 && last().tx === 0, "0 shows the whole picture again");
press("+");
await sleep(400);
ok(Math.abs(last().k - 1.5) < 1e-9, "+ zooms in");
press("ArrowLeft");
await sleep(60);
ok(last().tx > -150, "the arrow keys move the picture");
press("-");
await sleep(400);
ok(last().k === 1, "- zooms out");

// A chart zooms along its horizontal axis only, inside its plotting area.
navigator.open({
  axes: "x",
  region: ({ width, height }) => ({ x0: 44, x1: width - 12, y0: 18, y1: height - 30 }),
  maxScale: () => 50,
  live: true,
  draw: (camera) => drawn.push(camera)
});
ok(last().k === 1 && last().tx === 0, "opening another view starts whole");
button("in").click();
await sleep(400);
ok(last().k === 1.5 && last().ty === 0, "a chart does not zoom vertically");
pointer("pointerdown", 300, 300);
pointer("pointermove", 5300, 300);
pointer("pointerup", 5300, 300);
await sleep(60);
ok(Math.abs(last().tx - 44 * (1 - 1.5)) < 1e-6, "the start of the chart stays at its axis");

// A view without navigation (the residue chart) is drawn once, as it is.
navigator.open({ draw: (camera) => drawn.push(camera) });
const count = drawn.length;
ok(stage.querySelector(".view-nav").hidden && !stage.hasAttribute("tabindex"), "a view that does not zoom shows no buttons");
pointer("pointerdown", 300, 300);
pointer("pointermove", 500, 400);
pointer("pointerup", 500, 400);
stage.dispatchEvent(new w.WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true }));
await sleep(60);
ok(drawn.length === count, "and ignores drags and the wheel");

navigator.close();
done("views navigation");
