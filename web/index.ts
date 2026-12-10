/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The OPEN FIELD (PLACEMENT ▸ OPEN FIELD; user, 2026-12-08: "another placement called open field"): grass to the
 * tree line, no walls, no room; the listener in the middle facing FRONT.
 *
 *   where a position stands   panned as the ARENA: the angle round the listener is its direction, the distance how
 *                             much only there; and how far away it stands is how LATE (sound across 50 m of grass at
 *                             343 m/s, up to about 0.15 s) and how QUIET (the inverse distance from 5 m: the tree
 *                             line 20 dB down) it is heard (shown while it is moved). Moved while it plays, it glides.
 *   how tall it stands        how loud (flat = OFF … +10 dB)
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/openfield) to wbs-openfield-mix. The rack, the faces and the
 * hand are the venue kit (src/modules/venue): this is the place.
 */

import { PlaceView } from '../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../src/modules/venue/set';
import type { Format } from '../../src/modules/venue/client';

/** the field's radius and its centre, drawing metres; the real field (the TAP's pan.rs OPEN) */
const R = 12, ZC = 13;
const REAL = 50, NEAR = 5, SOUND = 343;
const ring = (n: number, count: number, r: number, turn: number): [number, number] => {
  const a = (n / count + turn) * Math.PI * 2;
  return [r * Math.sin(a), r * Math.cos(a)];
};
const circle = (r: number, y: number, n = 72): V3[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.sin(a) * r, y, ZC + Math.cos(a) * r];
});
const AZ: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};
/** how late (ms) and how much quieter (dB) a position is heard (the TAP's delay_s and distance_gain) */
const metres = (x: number, y: number) => Math.min(1, Math.hypot(x, y)) * REAL;
const lateMs = (x: number, y: number) => (metres(x, y) / SOUND) * 1000;
const downDb = (x: number, y: number) => 20 * Math.log10(Math.max(metres(x, y), NEAR) / NEAR);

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
    // the grass out past the tree line, the field mown a little shorter
    poly(circle(R * 1.6, 0), c.floor);
    poly(circle(R * 1.02, 0), c.field);
    // every 10 m out from the listener, a faint ring
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = dpr;
    for (let m = 10; m < REAL; m += 10) {
      g.beginPath();
      circle((m / REAL) * R, 0, 60).forEach((p, i) => { const [x, y] = P(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.closePath(); g.stroke();
    }
    // the tree line, the far side first
    const trees = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2).sort((a, b) => Math.cos(b) - Math.cos(a));
    for (const a of trees) {
      const X = Math.sin(a) * R * 1.32, Z = ZC + Math.cos(a) * R * 1.32;
      poly([[X - 0.12, 0, Z], [X + 0.12, 0, Z], [X + 0.12, 0.9, Z], [X - 0.12, 0.9, Z]], c.edge);
      poly([[X - 0.9, 0.7, Z], [X + 0.9, 0.7, Z], [X, 3.4, Z]], c.seat, c.board);
    }
    // the listener in the middle, facing FRONT
    const [hx, hy] = P([0, 0, ZC]), m = ppm(ZC), hr = 0.45 * m;
    g.fillStyle = c.ink; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.5, 0, 0, Math.PI * 2); g.fill();
    const [nx, ny] = P([0, 0, ZC + 0.8]);
    g.beginPath(); g.moveTo(nx, ny); g.lineTo(hx - hr * 0.5, hy - hr * 0.1); g.lineTo(hx + hr * 0.5, hy - hr * 0.1); g.closePath(); g.fill();
    const [fx, fy] = P([0, 0.4, ZC + R * 1.06]);
    g.font = font(0.7 * ppm(ZC + R)); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('FRONT', fx, fy);
  },
};

export class OpenFieldView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, OPEN_FIELD, 'M456 OPEN FIELD: no walls, the listener in the middle. The angle round the listener is where it is heard from, how far away how late and how quiet, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
