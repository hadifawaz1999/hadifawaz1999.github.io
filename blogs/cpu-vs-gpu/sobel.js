"use strict";
const SOBEL_X = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
const SOBEL_Y = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
function sobelPixel(gray, n, i, mode) {
  const x = i % n,
    y = Math.floor(i / n);
  let gx = 0,
    gy = 0;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const a = Math.max(0, Math.min(n - 1, x + dx)),
        b = Math.max(0, Math.min(n - 1, y + dy));
      const v = gray[b * n + a],
        k = (dy + 1) * 3 + dx + 1;
      gx += v * SOBEL_X[k];
      gy += v * SOBEL_Y[k];
    }
  const v = Math.min(
    255,
    Math.round(
      mode === "sobelX"
        ? Math.abs(gx)
        : mode === "sobelY"
          ? Math.abs(gy)
          : Math.hypot(gx, gy),
    ),
  );
  return [v, v, v];
}
if (typeof module !== "undefined") module.exports = sobelPixel;

let customKernel = [0, 0, 0, 0, 1, 0, 0, 0, 0];
function customSums(image, n, i, kernel = customKernel) {
  const x = i % n,
    y = Math.floor(i / n),
    sums = [0, 0, 0];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const p =
          image[
            Math.max(0, Math.min(n - 1, y + dy)) * n +
              Math.max(0, Math.min(n - 1, x + dx))
          ],
        w = kernel[(dy + 1) * 3 + dx + 1];
      for (let c = 0; c < 3; c++) sums[c] += p[c] * w;
    }
  return sums;
}
function customPixel(image, n, i, kernel = customKernel) {
  return customSums(image, n, i, kernel).map((v) =>
    Math.max(0, Math.min(255, Math.round(v))),
  );
}
