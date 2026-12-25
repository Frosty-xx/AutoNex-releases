import * as THREE from "three";

/** The five bars of the Autevo symbol, copied from Autevo_Symbol_OnLight.svg (416 x 416), top to bottom. */
const BARS: [number, number][][][] = [
  [[[166, 0], [250, 0], [296.29, 116], [119.71, 116]]],
  [[[113.33, 132], [302.67, 132], [325.02, 188], [217.02, 188], [208, 165.4], [198.98, 188], [90.98, 188]]],
  [[[82.2, 210], [190.2, 210], [167.06, 268], [59.06, 268]], [[225.8, 210], [333.8, 210], [356.94, 268], [248.94, 268]]],
  [[[45.49, 302], [153.49, 302], [108, 416], [0, 416]], [[262.51, 302], [370.51, 302], [416, 416], [308, 416]]],
];

/** One entry per row of the symbol. It stands on y = 0, centred on x = 0, `height` tall. */
export function symbolRows(height: number): THREE.Shape[][] {
  const k = height / 416;
  return BARS.map((row) => row.map((points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2((x - 208) * k, (416 - y) * k)))));
}

/** The angle of every diagonal of the identity, from the vertical. */
export const LEG_ANGLE = Math.atan(46.29 / 116);
