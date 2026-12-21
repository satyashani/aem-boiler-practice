// floatingName.js

const DEFAULT_PALETTE = [
  "#38bdf8",
  "#f472b6",
  "#a78bfa",
  "#34d399",
  "#fbbf24",
  "#fb7185",
];

/**
 * Creates a floating, bouncing name inside the viewport (or a custom container).
 * @param {string} name - The text to display.
 * @param {object} [options] - Optional configuration.
 * @returns {{ element: HTMLDivElement, setText: (newText: string) => void, pause: () => void, resume: () => void, destroy: () => void }}
 */
export function createFloatingName(name, options = {}) {
  const {
    container = document.body,
    speedX = 2.4,
    speedY = 1.9,
    fontSize = "clamp(1.5rem, 4vw, 3rem)",
    color = "#ffffff",
    background = "rgba(15, 23, 42, 0.85)",
    padding = "0.45em 0.9em",
    borderRadius = "999px",
    fontFamily = "system-ui, -apple-system, sans-serif",
    zIndex = 9999,
    changeColorOnBounce = true,
    palette = DEFAULT_PALETTE,
    startX = null,
    startY = null,
  } = options;

  const isWindowContainer = container === document.body;

  // Ensure a custom container can position its child
  if (!isWindowContainer && getComputedStyle(container).position === "static") {
    container.style.position = "relative";
  }

  const el = document.createElement("div");
  el.textContent = String(name ?? "");

  Object.assign(el.style, {
    position: isWindowContainer ? "fixed" : "absolute",
    top: "0",
    left: "0",
    fontSize,
    fontFamily,
    fontWeight: "700",
    lineHeight: "1",
    color,
    background,
    padding,
    borderRadius,
    zIndex: String(zIndex),
    pointerEvents: "none",
    userSelect: "none",
    whiteSpace: "nowrap",
    willChange: "transform",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.25)",
  });

  container.appendChild(el);

  const getBounds = () =>
    isWindowContainer
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: container.clientWidth, height: container.clientHeight };

  // Start at provided coordinates or a random valid spot
  const initialBounds = getBounds();
  let x = startX ?? Math.random() * Math.max(0, initialBounds.width - el.offsetWidth);
  let y = startY ?? Math.random() * Math.max(0, initialBounds.height - el.offsetHeight);
  let vx = speedX;
  let vy = speedY;
  let colorIndex = 0;
  let rafId = null;
  let running = true;

  function step() {
    if (!running) return;

    const { width: bw, height: bh } = getBounds();
    const { width: w, height: h } = el.getBoundingClientRect();

    x += vx;
    y += vy;

    let bounced = false;

    if (x <= 0) {
      x = 0;
      vx = Math.abs(vx);
      bounced = true;
    } else if (x + w >= bw) {
      x = Math.max(0, bw - w);
      vx = -Math.abs(vx);
      bounced = true;
    }

    if (y <= 0) {
      y = 0;
      vy = Math.abs(vy);
      bounced = true;
    } else if (y + h >= bh) {
      y = Math.max(0, bh - h);
      vy = -Math.abs(vy);
      bounced = true;
    }

    if (bounced && changeColorOnBounce && palette.length > 0) {
      colorIndex = (colorIndex + 1) % palette.length;
      el.style.color = palette[colorIndex];
    }

    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    rafId = requestAnimationFrame(step);
  }

  function handleResize() {
    const { width: bw, height: bh } = getBounds();
    const maxX = Math.max(0, bw - el.offsetWidth);
    const maxY = Math.max(0, bh - el.offsetHeight);
    if (x > maxX) x = maxX;
    if (y > maxY) y = maxY;
  }

  window.addEventListener("resize", handleResize);
  rafId = requestAnimationFrame(step);

  return {
    element: el,
    setText(newText) {
      el.textContent = String(newText ?? "");
      handleResize();
    },
    pause() {
      running = false;
      cancelAnimationFrame(rafId);
    },
    resume() {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(step);
    },
    destroy() {
      this.pause();
      window.removeEventListener("resize", handleResize);
      el.remove();
    },
  };
}

export default createFloatingName;