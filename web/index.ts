/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The OPEN FIELD (PLACEMENT ▸ OPEN FIELD): grass to the tree line, no walls, no room. The listener is in the middle
 * and faces FRONT.
 *
 *   where a position stands   Panned as in the ARENA: the angle around the listener is its direction, and the distance
 *                             is how much it is only there. The distance is also how LATE (sound across 50 m of grass
 *                             at 343 m/s, at most about 0.15 s) and how QUIET (the inverse distance from 5 m: the tree
 *                             line is 20 decibels down) it is heard (shown while it moves). When it moves while it plays, it
 *                             glides.
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/openfield) to wbs-openfield-mix. The rack, the faces and the
 * hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "another placement called open field").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (OpenFieldView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The radius and the centre of the field, drawing metres. */
const RADIUS = 12, CENTRE_DEPTH = 13;
/** The real field (OPEN in pan.rs of the TAP): radius in metres, near distance in metres, speed of sound in metres per second. */
const REAL = 50, NEAR = 5, SOUND = 343;
/** Gives position `slot` of `count` on a ring of radius `radius`, turned by `turn`. Why: the home positions. */
const ring = (slot: number, count: number, radius: number, turn: number): [number, number] => {
  const angle = (slot / count + turn) * Math.PI * 2;
  return [radius * Math.sin(angle), radius * Math.cos(angle)];
};
/** Gives a circle of radius `radius` at height `height` around the centre. */
const circle = (radius: number, height: number, pointCount = 72): V3[] => Array.from({ length: pointCount }, (_, pointIndex) => {
  const angle = (pointIndex / pointCount) * Math.PI * 2;
  return [Math.sin(angle) * radius, height, CENTRE_DEPTH + Math.cos(angle) * radius];
});
/** The speakers of each format: name, angle (degrees, 0 = FRONT), and the channel that lights it. */
const AZIMUTHS: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};
/** Gives the real distance of a position, in metres. */
const metres = (panAcross: number, panDepth: number) => Math.min(1, Math.hypot(panAcross, panDepth)) * REAL;
/** Gives how late a position is heard, in milliseconds (the delay of the TAP). Why: shown while it moves. */
const lateMilliseconds = (panAcross: number, panDepth: number) => (metres(panAcross, panDepth) / SOUND) * 1000;
/** Gives how much quieter a position is heard, in decibels (distance_gain of the TAP). Why: shown while it moves. */
const downDecibels = (panAcross: number, panDepth: number) => 20 * Math.log10(Math.max(metres(panAcross, panDepth), NEAR) / NEAR);

/** The OPEN FIELD place. Why: the venue kit draws and pans from it. */
export const OPEN_FIELD: Place = {
  key: 'openfield', name: 'OPEN FIELD', cameraHeight: 12, cameraDepth: 15, hmax: 3.2, radius: 0.5, format0: '5.1',
  fit: [[-RADIUS * 1.25, 0, CENTRE_DEPTH], [RADIUS * 1.25, 0, CENTRE_DEPTH], [0, 4, CENTRE_DEPTH + RADIUS * 1.3], [0, -0.3, CENTRE_DEPTH - RADIUS * 1.1]],
  home: (positionIndex) => (positionIndex < 4 ? ring(positionIndex, 4, 0.2, 0.125) : positionIndex < 10 ? ring(positionIndex - 4, 6, 0.5, 0) : ring(positionIndex - 10, 6, 0.85, 1 / 12)),
  clamp: (panAcross, panDepth) => { const distance = Math.hypot(panAcross, panDepth); return distance > 1 ? [panAcross / distance, panDepth / distance] : [panAcross, panDepth]; },
  toWorld: (panAcross, panDepth) => [panAcross * RADIUS, CENTRE_DEPTH + panDepth * RADIUS],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / RADIUS, (worldDepth - CENTRE_DEPTH) / RADIUS],
  speakers: (format) => AZIMUTHS[format].map(([speakerName, azimuth, channel]) => { const angle = (azimuth * Math.PI) / 180; return [speakerName, Math.sin(angle) * RADIUS * 1.12, 2.2, CENTRE_DEPTH + Math.cos(angle) * RADIUS * 1.12, channel]; }),
  moving: (position) => `${Math.round(lateMilliseconds(position.x, position.y))} ms −${downDecibels(position.x, position.y).toFixed(0)} dB`,
  drawFloor: ({ context: context, polygon: polygon, project: project, colours: colours, font, pixelRatio: devicePixelRatio, ppm: pixelsPerMetre }: Draw) => {
    // The grass out past the tree line, and the field mown a little shorter.
    polygon(circle(RADIUS * 1.6, 0), colours.floor);
    polygon(circle(RADIUS * 1.02, 0), colours.field);
    // A faint ring each 10 m out from the listener.
    context.strokeStyle = 'rgba(255,255,255,0.12)'; context.lineWidth = devicePixelRatio;
    for (let ringMetres = 10; ringMetres < REAL; ringMetres += 10) {
      context.beginPath();
      circle((ringMetres / REAL) * RADIUS, 0, 60).forEach((point, pointIndex) => { const [screenAcross, screenDown] = project(point); if (pointIndex) context.lineTo(screenAcross, screenDown); else context.moveTo(screenAcross, screenDown); });
      context.closePath(); context.stroke();
    }
    // The tree line, the far side first.
    const trees = Array.from({ length: 28 }, (_, treeIndex) => (treeIndex / 28) * Math.PI * 2).sort((first, second) => Math.cos(second) - Math.cos(first));
    for (const angle of trees) {
      const treeAcross = Math.sin(angle) * RADIUS * 1.32, treeDepth = CENTRE_DEPTH + Math.cos(angle) * RADIUS * 1.32;
      polygon([[treeAcross - 0.12, 0, treeDepth], [treeAcross + 0.12, 0, treeDepth], [treeAcross + 0.12, 0.9, treeDepth], [treeAcross - 0.12, 0.9, treeDepth]], colours.edge);
      polygon([[treeAcross - 0.9, 0.7, treeDepth], [treeAcross + 0.9, 0.7, treeDepth], [treeAcross, 3.4, treeDepth]], colours.seat, colours.board);
    }
    // The listener in the middle, facing FRONT.
    const [headAcross, headDown] = project([0, 0, CENTRE_DEPTH]), metre = pixelsPerMetre(CENTRE_DEPTH), headRadius = 0.45 * metre;
    context.fillStyle = colours.ink; context.beginPath(); context.ellipse(headAcross, headDown, headRadius, headRadius * 0.5, 0, 0, Math.PI * 2); context.fill();
    const [noseAcross, noseDown] = project([0, 0, CENTRE_DEPTH + 0.8]);
    context.beginPath(); context.moveTo(noseAcross, noseDown); context.lineTo(headAcross - headRadius * 0.5, headDown - headRadius * 0.1); context.lineTo(headAcross + headRadius * 0.5, headDown - headRadius * 0.1); context.closePath(); context.fill();
    const [frontAcross, frontDown] = project([0, 0.4, CENTRE_DEPTH + RADIUS * 1.06]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPicture(context, 'FRONT', frontAcross, frontDown, font(0.7 * pixelsPerMetre(CENTRE_DEPTH + RADIUS)), colours.ink, 'bottom');
  },
};

/** The OPEN FIELD view: the venue kit with this place. Why: src/app.ts builds it. */
export class OpenFieldView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, OPEN_FIELD, 'M456 OPEN FIELD: no walls, the listener in the middle. The angle round the listener is where it is heard from, how far away how late and how quiet, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
