export function initTimeSeries() {
  const svg = document.querySelector(".signal svg"),
    paths = [...svg.querySelectorAll(".traces path")],
    button = document.querySelector("#motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let running = !preference.matches,
    offset = 0,
    last = 0,
    frame = 0;
  function draw() {
    const d = ["", "", ""];
    for (let x = 0; x <= 640; x += 2) {
      const u = x + offset,
        phase = u % 92,
        g = (c, w) => Math.exp(-Math.pow((phase - c) / w, 2));
      const values = [
        17 + 8 * Math.sin(u * 0.055) + 3 * Math.sin(u * 0.16),
        50 -
          5 * g(18, 6) +
          5 * g(34, 2) -
          14 * g(39, 2.4) +
          7 * g(44, 2.7) -
          5 * g(64, 9),
        83 +
          7 * Math.sin(u * 0.025) +
          3 * Math.sin(u * 0.13) +
          2 * Math.sin(u * 0.71),
      ];
      values.forEach(
        (v, i) => (d[i] += (x ? "L" : "M") + x + " " + v.toFixed(2) + " "),
      );
    }
    paths.forEach((p, i) => p.setAttribute("d", d[i]));
  }
  function tick(now) {
    if (!running || document.hidden) return;
    if (last) offset += Math.min(now - last, 50) * 0.025;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    button.textContent = running ? "Pause" : "Play";
    if (running && !document.hidden) frame = requestAnimationFrame(tick);
  }
  button.addEventListener("click", () => {
    running = !running;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  preference.addEventListener("change", () => {
    running = !preference.matches;
    sync();
  });
  draw();
  sync();
}
