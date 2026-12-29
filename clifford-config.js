// Behavioral constants ported from reference/clifford_animation_v2.c.
// This is the only place to tune the display; the attractor math itself lives
// in app.js and mirrors the C file exactly.

const SPREAD = 0.75;

export const CONFIG = Object.freeze({
  // terminal/status pane
  VISIBLE_LINES: 6,

  // bounds for the editable poles (rejects absurd magnitudes)
  MAX_POLE_MAGNITUDE: 10,

  // program constants (do not change for performance: fidelity is locked)
  WIDTH: 1000,
  HEIGHT: 1000,
  NPOINTS: 300000,
  BURN_IN: 1000,
  PP_STEP: 0.001,
  FRAME_MS: 30, // FRAME_US 30000 / 1000
  FIT_SMOOTH: 1, // 0 = frozen, 1 = no smoothing
  SPREAD,

  PMIN: Object.freeze([-2.0 - SPREAD, 1.45, -0.453, -1.12 - SPREAD]),
  PMAX: Object.freeze([-1.0 + SPREAD, 1.45 + SPREAD * 2, -0.453 + SPREAD, -1.12]),

  // G_rgb(1.0, 0.8, 0.2) -> Set_Color_Rgb_DX uses (int)(256*value), clamped
  PEN: Object.freeze({ r: 255, g: 204, b: 51 }),
});
