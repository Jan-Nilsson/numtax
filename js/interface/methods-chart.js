/* Growth chart for the Methods page: steps against n on logarithmic axes.
   On these axes n^k is a straight line of slope k, which is the point. The
   colours come from CSS classes, so the chart follows the light/dark theme. */
(function () {
  "use strict";

  const host = document.getElementById("growth-chart");
  if (!host) return;

  const NS = "http://www.w3.org/2000/svg";
  const X_MAX = 18;
  const Y_MIN = -1;
  const Y_MAX = 18;
  const LIMIT_X = Math.log10(2 ** 53 - 1);
  const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

  // y(x) is log10(steps) for n = 10^x. Parts of a label marked "sup" are
  // drawn as superscripts.
  const SERIES = [
    { tier: "linear", from: 0, y: (x) => x, label: [["O(n)"]] },
    { tier: "root", from: 0, y: (x) => x / 2, label: [["O(√n)"]] },
    { tier: "root", from: 0, y: (x) => x / 3, label: [["O(n"], ["1/3", "sup"], [")"]] },
    { tier: "root", from: 0, y: (x) => x / 4, label: [["O(n"], ["1/4", "sup"], [")"]] },
    {
      tier: "fast",
      from: Math.log10(2),
      y: (x) => Math.log10(x * Math.log2(10)),
      label: [["O(log n)"]]
    },
    { tier: "fast", from: 0, y: () => 0, label: [["O(1)"]] }
  ];

  function el(name, attributes, text) {
    const node = document.createElementNS(NS, name);

    Object.entries(attributes || {}).forEach(([key, value]) => {
      node.setAttribute(key, value);
    });

    if (text !== undefined) node.textContent = text;
    return node;
  }

  function power(exponent) {
    if (exponent === 0) return "1";
    return "10" + String(exponent).split("").map((digit) => SUPERSCRIPT[digit]).join("");
  }

  function labelNode(parts, attributes) {
    const text = el("text", attributes);

    parts.forEach(([content, mode]) => {
      const span = el("tspan", {}, content);

      if (mode === "sup") {
        span.setAttribute("dy", "-4");
        span.setAttribute("font-size", "8.5");
      } else if (text.lastChild && text.lastChild.getAttribute("dy")) {
        span.setAttribute("dy", "4");
        span.setAttribute("font-size", "11");
      }

      text.appendChild(span);
    });

    return text;
  }

  function draw() {
    const width = Math.max(280, Math.round(host.clientWidth - 16));
    const narrow = width < 480;
    const height = narrow ? 270 : 330;
    const margin = { left: 40, right: narrow ? 66 : 84, top: 20, bottom: 38 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;

    const X = (x) => margin.left + (x / X_MAX) * plotWidth;
    const Y = (y) => margin.top + (1 - (y - Y_MIN) / (Y_MAX - Y_MIN)) * plotHeight;

    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      "aria-hidden": "true",
      focusable: "false"
    });

    for (let tick = 0; tick <= Y_MAX; tick += 3) {
      svg.appendChild(el("line", {
        class: "gc-grid", x1: margin.left, x2: margin.left + plotWidth, y1: Y(tick), y2: Y(tick)
      }));
      svg.appendChild(el("text", {
        class: "gc-text", x: margin.left - 7, y: Y(tick) + 3.5, "text-anchor": "end"
      }, power(tick)));
    }

    for (let tick = 0; tick <= X_MAX; tick += 3) {
      svg.appendChild(el("line", {
        class: "gc-grid", x1: X(tick), x2: X(tick), y1: margin.top, y2: margin.top + plotHeight
      }));
      svg.appendChild(el("text", {
        class: "gc-text", x: X(tick), y: margin.top + plotHeight + 15, "text-anchor": "middle"
      }, power(tick)));
    }

    svg.appendChild(el("line", {
      class: "gc-axis", x1: margin.left, x2: margin.left + plotWidth,
      y1: margin.top + plotHeight, y2: margin.top + plotHeight
    }));
    svg.appendChild(el("line", {
      class: "gc-axis", x1: margin.left, x2: margin.left, y1: margin.top, y2: margin.top + plotHeight
    }));

    svg.appendChild(el("text", {
      class: "gc-title", x: margin.left + plotWidth, y: height - 6, "text-anchor": "end"
    }, "n, the input →"));
    svg.appendChild(el("text", {
      class: "gc-title", x: margin.left + 2, y: 11
    }, "↑ steps"));

    // Rough reference: about 10^8 simple steps take a second in a browser.
    svg.appendChild(el("line", {
      class: "gc-limit", x1: margin.left, x2: margin.left + plotWidth, y1: Y(8), y2: Y(8)
    }));
    svg.appendChild(el("text", {
      class: "gc-text", x: margin.left + 8, y: Y(8) - 6
    }, narrow ? "10⁸ steps ≈ 1 s (rough)" : "10⁸ steps: about a second (rough)"));

    // Largest input Numtax accepts.
    svg.appendChild(el("line", {
      class: "gc-limit", x1: X(LIMIT_X), x2: X(LIMIT_X), y1: margin.top, y2: margin.top + plotHeight
    }));
    svg.appendChild(el("text", {
      class: "gc-text", x: X(LIMIT_X) - 5, y: Y(11.5), "text-anchor": "end"
    }, "2⁵³ − 1"));

    SERIES.forEach((series) => {
      const points = [];

      for (let x = series.from; x <= X_MAX + 1e-9; x += 0.1) {
        points.push(`${X(x).toFixed(1)},${Y(series.y(x)).toFixed(1)}`);
      }

      svg.appendChild(el("polyline", {
        class: "gc-line", "data-tier": series.tier, points: points.join(" ")
      }));

      svg.appendChild(labelNode(series.label, {
        class: "gc-label",
        "data-tier": series.tier,
        x: X(X_MAX) + 7,
        y: Y(series.y(X_MAX)) + 4
      }));
    });

    host.replaceChildren(svg);
  }

  let frame = 0;

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  draw();

  if ("ResizeObserver" in window) {
    new ResizeObserver(schedule).observe(host);
  } else {
    window.addEventListener("resize", schedule);
  }
})();
