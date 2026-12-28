const A = 6378137;
const E2 = 0.00669437999014;

/** Radians and metres to earth-centred coordinates (WGS84). */
export function toEcef(lon: number, lat: number, height: number): [number, number, number] {
  const n = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
  return [(n + height) * Math.cos(lat) * Math.cos(lon), (n + height) * Math.cos(lat) * Math.sin(lon), (n * (1 - E2) + height) * Math.sin(lat)];
}

/** The way back, by Bowring's method. Accurate to well under a millimetre near the ground. */
export function fromEcef(x: number, y: number, z: number): [lon: number, lat: number, height: number] {
  const b = A * Math.sqrt(1 - E2);
  const p = Math.hypot(x, y);
  const theta = Math.atan2(z * A, p * b);
  const lat = Math.atan2(z + ((A * A - b * b) / b) * Math.sin(theta) ** 3, p - E2 * A * Math.cos(theta) ** 3);
  const n = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
  return [Math.atan2(y, x), lat, p / Math.cos(lat) - n];
}
