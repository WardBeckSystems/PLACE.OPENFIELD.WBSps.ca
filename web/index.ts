/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The OPEN FIELD (PLACEMENT ▸ OPEN FIELD): grass to the tree line, no walls, no room. The listener is in the middle
 * and faces FRONT.
 *
 *   where a position stands   Panned as in the ARENA: the angle around the listener is its direction, and the distance
 *                             is how much it is only there. The distance is also how LATE (sound across 50 m of grass
 *                             at 343 m/s, max. approx. 0.15 s) and how QUIET (the inverse distance from 5 m: the tree
 *                             line is 20 dB down) it is heard (shown while it moves). When it moves while it plays, it
 *                             glides.
 *   how tall it stands        How loud (flat = OFF … +10 dB).
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/openfield) to wbs-openfield-mix. The rack, the faces and the
 * hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "another placement called open field").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (OpenFieldView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPic } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The radius and the centre of the field, drawing metres. */
const R = 12, ZC = 13;
/** The real field (OPEN in pan.rs of the TAP): radius m, near distance m, speed of sound m/s. */
const REAL = 50, NEAR = 5, SOUND = 343;
/** Gives position `n` of `count` on a ring of radius `r`, turned by `turn`. Why: the home positions. */
const ring = (n: number, count: number, r: number, turn: number): [number, number] => {
  const a = (n / count + turn) * Math.PI * 2;
  return [r * Math.sin(a), r * Math.cos(a)];
};
/** Gives a circle of radius `r` at height `y` around the centre. */
const circle = (r: number, y: number, n = 72): V3[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.sin(a) * r, y, ZC + Math.cos(a) * r];
});
/** The speakers of each format: name, angle (degrees, 0 = FRONT), and the channel that lights it. */
const AZ: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};
/** Gives the real distance of a position, m. */
const metres = (x: number, y: number) => Math.min(1, Math.hypot(x, y)) * REAL;
/** Gives how late a position is heard, ms (delay_s of the TAP). Why: shown while it moves. */
const lateMs = (x: number, y: number) => (metres(x, y) / SOUND) * 1000;
/** Gives how much quieter a position is heard, dB (distance_gain of the TAP). Why: shown while it moves. */
const downDb = (x: number, y: number) => 20 * Math.log10(Math.max(metres(x, y), NEAR) / NEAR);

/** The OPEN FIELD place. Why: the venue kit draws and pans from it. */
export const OPEN_FIELD: Place = {
  key: 'openfield', name: 'OPEN FIELD', camY: 12, z0: 15, hmax: 3.2, r: 0.5, format0: '5.1',
  fit: [[-R * 1.25, 0, ZC], [R * 1.25, 0, ZC], [0, 4, ZC + R * 1.3], [0, -0.3, ZC - R * 1.1]],
  home: (k) => (k < 4 ? ring(k, 4, 0.2, 0.125) : k < 10 ? ring(k - 4, 6, 0.5, 0) : ring(k - 10, 6, 0.85, 1 / 12)),
  clamp: (x, y) => { const r = Math.hypot(x, y); return r > 1 ? [x / r, y / r] : [x, y]; },
  toWorld: (x, y) => [x * R, ZC + y * R],
  fromWorld: (X, Z) => [X / R, (Z - ZC) / R],
  speakers: (f) => AZ[f].map(([n, az, ch]) => { const a = (az * Math.PI) / 180; return [n, Math.sin(a) * R * 1.12, 2.2, ZC + Math.cos(a) * R * 1.12, ch]; }),
  moving: (p) => `${Math.round(lateMs(p.x, p.y))} ms −${downDb(p.x, p.y).toFixed(0)} dB`,
  drawFloor: ({ g, poly, P, c, font, dpr, ppm }: Draw) => {
    // The grass out past the tree line, and the field mown a little shorter.
    poly(circle(R * 1.6, 0), c.floor);
    poly(circle(R * 1.02, 0), c.field);
    // A faint ring each 10 m out from the listener.
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = dpr;
    for (let m = 10; m < REAL; m += 10) {
      g.beginPath();
      circle((m / REAL) * R, 0, 60).forEach((p, i) => { const [x, y] = P(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.closePath(); g.stroke();
    }
    // The tree line, the far side first.
    const trees = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2).sort((a, b) => Math.cos(b) - Math.cos(a));
    for (const a of trees) {
      const X = Math.sin(a) * R * 1.32, Z = ZC + Math.cos(a) * R * 1.32;
      poly([[X - 0.12, 0, Z], [X + 0.12, 0, Z], [X + 0.12, 0.9, Z], [X - 0.12, 0.9, Z]], c.edge);
      poly([[X - 0.9, 0.7, Z], [X + 0.9, 0.7, Z], [X, 3.4, Z]], c.seat, c.board);
    }
    // The listener in the middle, facing FRONT.
    const [hx, hy] = P([0, 0, ZC]), m = ppm(ZC), hr = 0.45 * m;
    g.fillStyle = c.ink; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.5, 0, 0, Math.PI * 2); g.fill();
    const [nx, ny] = P([0, 0, ZC + 0.8]);
    g.beginPath(); g.moveTo(nx, ny); g.lineTo(hx - hr * 0.5, hy - hr * 0.1); g.lineTo(hx + hr * 0.5, hy - hr * 0.1); g.closePath(); g.fill();
    const [fx, fy] = P([0, 0.4, ZC + R * 1.06]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPic(g, 'FRONT', fx, fy, font(0.7 * ppm(ZC + R)), c.ink, 'bottom');
  },
};

/** The OPEN FIELD view: the venue kit with this place. Why: src/app.ts builds it. */
export class OpenFieldView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, OPEN_FIELD, 'M456 OPEN FIELD: no walls, the listener in the middle. The angle round the listener is where it is heard from, how far away how late and how quiet, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
