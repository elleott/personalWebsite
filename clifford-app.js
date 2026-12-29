import { CONFIG } from './clifford-config.js';

const {
  VISIBLE_LINES, MAX_POLE_MAGNITUDE, WIDTH, HEIGHT, NPOINTS, BURN_IN,
  PP_STEP, FRAME_MS, FIT_SMOOTH, PMIN, PMAX, PEN,
} = CONFIG;

// ImageData's Uint32 view is RGBA bytes in memory order. Detect byte order once
// so the packed pen color matches on any platform.
const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 0x04;
const BLACK = 0xff000000; // opaque black in either byte order
const GOLD = LITTLE_ENDIAN
  ? (0xff000000 | (PEN.b << 16) | (PEN.g << 8) | PEN.r)
  : (0xff000000 | (PEN.r << 16) | (PEN.g << 8) | PEN.b);

// ---------------------------------------------------------------------------
// Pure simulation (ported line for line from clifford_animation_v2.c)
// ---------------------------------------------------------------------------

export function createState(pmin = PMIN, pmax = PMAX) {
  return {
    p: pmin.slice(),          // a, b, c, d
    pd: [1.0, 1.0, 1.0, 1.0], // ping-pong directions
    pmin: pmin.slice(),       // editable poles, default to the C constants
    pmax: pmax.slice(),
    // smoothed fit, carried across frames (FIT_SMOOTH = 1 -> no smoothing)
    sm_cx: 0, sm_cy: 0, sm_big: 0,
    first: 1,
  };
}

// void clifford(double x, double y, double *nx, double *ny, a, b, c, d)
//   *nx = sin(a*y) + c*cos(a*x)
//   *ny = sin(b*x) + d*cos(b*y)
// Inlined in the hot loops below (both outputs use the OLD x and y).

// void attractor_bounds(...): BURN_IN + npoints iterations, min/max after burn-in
function attractorBounds(a, b, c, d) {
  let x = 0.1, y = 0.1;
  let minx = 0, maxx = 0, miny = 0, maxy = 0;
  const total = BURN_IN + NPOINTS;

  for (let i = 0; i < total; i++) {
    const nx = Math.sin(a * y) + c * Math.cos(a * x);
    const ny = Math.sin(b * x) + d * Math.cos(b * y);
    x = nx; y = ny;
    if (i < BURN_IN) continue;

    if (x < minx) minx = x;
    if (x > maxx) maxx = x;
    if (y < miny) miny = y;
    if (y > maxy) maxy = y;
  }

  return [(minx + maxx) / 2, (miny + maxy) / 2, maxx - minx, maxy - miny];
}

// void draw_attractor(long npoints, a, b, c, d)
// Writes into `words`, a Uint32Array view over a WIDTH x HEIGHT ImageData buffer.
export function computeFrame(state, words) {
  const [a, b, c, d] = state.p;

  const [cx, cy, ddx, ddy] = attractorBounds(a, b, c, d);
  let big = ddx > ddy ? ddx : ddy;
  if (big <= 0) big = 1;

  if (state.first) {
    state.sm_cx = cx; state.sm_cy = cy; state.sm_big = big;
    state.first = 0;
  } else {
    state.sm_cx += FIT_SMOOTH * (cx - state.sm_cx);
    state.sm_cy += FIT_SMOOTH * (cy - state.sm_cy);
    state.sm_big += FIT_SMOOTH * (big - state.sm_big);
  }

  const step = 0.9 * Math.min(WIDTH, HEIGHT) / state.sm_big;
  const sx = WIDTH / 2 - state.sm_cx * step;
  const sy = HEIGHT / 2 - state.sm_cy * step;

  words.fill(BLACK); // G_rgb(0,0,0); G_clear()

  let x = 0.1, y = 0.1;
  for (let i = 0; i < BURN_IN; i++) {
    const nx = Math.sin(a * y) + c * Math.cos(a * x);
    const ny = Math.sin(b * x) + d * Math.cos(b * y);
    x = nx; y = ny;
  }

  for (let i = 0; i < NPOINTS; i++) {
    const nx = Math.sin(a * y) + c * Math.cos(a * x);
    const ny = Math.sin(b * x) + d * Math.cos(b * y);
    x = nx; y = ny;

    const px = sx + x * step;
    const py = sy + y * step;

    // G_point -> Point_X -> (int) cast, X-style y-flip, then clipped draw
    const ix = Math.trunc(px);
    const iy = HEIGHT - 1 - Math.trunc(py);
    if (ix >= 0 && ix < WIDTH && iy >= 0 && iy < HEIGHT) {
      words[iy * WIDTH + ix] = GOLD;
    }
  }
}

// printf("a = %6.3f   b = %6.3f   c = %6.3f   d = %6.3f\n", ...)
function fixed6(v) {
  return v.toFixed(3).padStart(6, ' ');
}

export function formatStatusLine(p) {
  return `a = ${fixed6(p[0])}   b = ${fixed6(p[1])}   c = ${fixed6(p[2])}   d = ${fixed6(p[3])}`;
}

// p[k] += pd[k]*PP_STEP, clamped and ping-ponged at pmax/pmin
export function advanceParameters(state) {
  for (let k = 0; k < 4; k++) {
    state.p[k] += state.pd[k] * PP_STEP;
    if (state.p[k] >= state.pmax[k]) {
      state.p[k] = state.pmax[k]; state.pd[k] = -1.0;
    } else if (state.p[k] <= state.pmin[k]) {
      state.p[k] = state.pmin[k]; state.pd[k] = +1.0;
    }
  }
}

// ---------------------------------------------------------------------------
// Page shell, frame loop, controls
// ---------------------------------------------------------------------------

function boot() {
  // keep the terminal pane's height tied to the single config constant
  document.documentElement.style.setProperty('--visible-lines', String(VISIBLE_LINES));

  const canvas = document.getElementById('animation');
  const ctx = canvas.getContext('2d', { alpha: false });
  const image = ctx.createImageData(WIDTH, HEIGHT);
  const words = new Uint32Array(image.data.buffer);

  const output = document.getElementById('terminal-output');
  const errorEl = document.getElementById('terminal-error');
  const pauseBtn = document.getElementById('pause-btn');
  const restartBtn = document.getElementById('restart-btn');
  const speedBtns = Array.from(document.querySelectorAll('[data-speed]'));
  const polesApplyBtn = document.getElementById('poles-apply');
  const polesResetBtn = document.getElementById('poles-reset');
  const polesError = document.getElementById('poles-error');
  const poleInputs = ['a', 'b', 'c', 'd'].map((name) => ({
    start: document.getElementById(`${name}-start`),
    end: document.getElementById(`${name}-end`),
  }));

  const statusLines = [];
  let pmin = PMIN.slice();
  let pmax = PMAX.slice();
  let state = createState(pmin, pmax);
  let running = true;
  let speed = 1;
  let raf = 0;
  let lastFrame = 0;

  function renderStatus() {
    output.textContent = statusLines.join('\n');
  }

  function pushLine(text) {
    statusLines.push(text);
    while (statusLines.length > VISIBLE_LINES) statusLines.shift();
    renderStatus();
  }

  function clearCanvas() {
    words.fill(BLACK);
    ctx.putImageData(image, 0, 0);
  }

  function setPauseLabel(isRunning) {
    pauseBtn.textContent = isRunning ? 'pause' : 'resume';
    pauseBtn.setAttribute('aria-pressed', String(!isRunning));
  }

  function tick(now) {
    if (!running) return;
    if (now - lastFrame < FRAME_MS / speed) {
      raf = requestAnimationFrame(tick);
      return;
    }
    lastFrame = now;

    try {
      // printf comes before the drawing in main()'s loop
      pushLine(formatStatusLine(state.p));
      computeFrame(state, words);
      ctx.putImageData(image, 0, 0); // G_display_image()
      advanceParameters(state);
    } catch (err) {
      running = false;
      setPauseLabel(false);
      errorEl.textContent = `error: ${err && err.message ? err.message : String(err)}`;
      return;
    }

    raf = requestAnimationFrame(tick); // usleep(FRAME_US) is handled by the pacing above
  }

  function togglePause() {
    running = !running;
    setPauseLabel(running);
    if (running) {
      lastFrame = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (raf) {
      cancelAnimationFrame(raf);
    }
  }

  function restart() {
    state = createState(pmin, pmax);
    statusLines.length = 0;
    errorEl.textContent = '';
    clearCanvas();
    renderStatus();
    running = true;
    setPauseLabel(true);
    lastFrame = performance.now();
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }

  function fillPoleInputs() {
    poleInputs.forEach((row, k) => {
      row.start.value = pmin[k].toFixed(3);
      row.end.value = pmax[k].toFixed(3);
    });
  }

  function applyPoles() {
    const nextMin = [];
    const nextMax = [];
    for (const row of poleInputs) {
      const start = Number(row.start.value);
      const end = Number(row.end.value);
      if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end ||
          Math.abs(start) > MAX_POLE_MAGNITUDE || Math.abs(end) > MAX_POLE_MAGNITUDE) {
        polesError.textContent = `poles: use finite values within ±${MAX_POLE_MAGNITUDE}, start < end`;
        return;
      }
      nextMin.push(start);
      nextMax.push(end);
    }
    pmin = nextMin;
    pmax = nextMax;
    polesError.textContent = '';
    restart();
  }

  function resetPoles() {
    pmin = PMIN.slice();
    pmax = PMAX.slice();
    polesError.textContent = '';
    fillPoleInputs();
    restart();
  }

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speed = Number(btn.dataset.speed);
      speedBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      lastFrame = performance.now();
    });
  });
  pauseBtn.addEventListener('click', togglePause);
  restartBtn.addEventListener('click', restart);
  polesApplyBtn.addEventListener('click', applyPoles);
  polesResetBtn.addEventListener('click', resetPoles);

  // autoplay on load
  fillPoleInputs();
  clearCanvas();
  renderStatus();
  setPauseLabel(true);
  raf = requestAnimationFrame(tick);
}

if (typeof document !== 'undefined') {
  boot();
}
