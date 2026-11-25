"use strict";
const $ = (id) => document.getElementById(id),
  bg = [24, 32, 45];
let n = 32,
  pixels = [],
  result = [],
  tick = 0,
  running = false,
  timer = null,
  erase = false,
  drawing = false,
  last = null;
let originalImage = null;
const uploadedResolutions = new Map();
function forgetUpload() {
  originalImage = null;
  uploadedResolutions.clear();
}
function uploadedPixels() {
  if (!uploadedResolutions.has(n)) {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    const ctx = c.getContext("2d");
    ctx.fillStyle = `rgb(${bg.join(",")})`;
    ctx.fillRect(0, 0, n, n);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const scale = Math.min(n / originalImage.width, n / originalImage.height);
    ctx.drawImage(
      originalImage,
      (n - originalImage.width * scale) / 2,
      (n - originalImage.height * scale) / 2,
      originalImage.width * scale,
      originalImage.height * scale,
    );
    const data = ctx.getImageData(0, 0, n, n).data;
    uploadedResolutions.set(
      n,
      Array.from({ length: total() }, (_, i) =>
        Array.from(data.slice(i * 4, i * 4 + 3)),
      ),
    );
  }
  return uploadedResolutions.get(n);
}
const canvases = ["source", "cpu", "gpu"];
const workers = (id) => Number($(id + "Workers").value);
const total = () => n * n;
const GROUP = 32;
let FRAMES = 240;
const ideal = () => $("mode").value === "ideal";
let plans = {},
  timing = {};
const dark = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 128;
const specs = [
  ["repeat", "Workload repetitions", 1024, 1, 1000000],
  ["ops", "Instructions per pixel", 4, 1, 1000],
  ["simd", "CPU SIMD vector width", 256, 32, 512],
  ["clock", "CPU clock (GHz)", 3.5, 0.1, 10],
  ["issue", "CPU vector instructions / cycle", 1, 0.01, 8],
  ["coreBW", "CPU bandwidth per active core (GB/s)", 10, 0.1, 10000],
  ["cpuBW", "CPU shared RAM bandwidth cap (GB/s)", 50, 0.1, 10000],
  ["lanes", "GPU execution lanes / SM", 128, 32, 256],
  ["gclock", "GPU clock (GHz)", 1.5, 0.1, 10],
  ["gissue", "GPU lane instructions / cycle", 1, 0.01, 8],
  ["smBW", "GPU bandwidth per active SM (GB/s)", 12, 0.1, 10000],
  ["gpuBW", "GPU shared VRAM bandwidth cap (GB/s)", 300, 0.1, 10000],
  ["link", "Host link bandwidth (GB/s)", 16, 0.1, 1000],
  ["launch", "GPU launch latency (µs)", 5, 0, 1000],
  ["transferLatency", "Fixed latency per transfer (µs)", 3, 0, 1000],
];
$("parameters").innerHTML = specs
  .map(
    ([id, label, v, min, max]) =>
      `<label data-param="${id}">${label}<input id="${id}" type="number" value="${v}" min="${min}" max="${max}" step="any"></label>`,
  )
  .join("");
$("simd").outerHTML =
  `<select id="simd"><option value="32">Scalar (32 bits)</option><option value="128">SSE (128 bits)</option><option value="256" selected>AVX2 (256 bits)</option><option value="512">AVX-512 (512 bits)</option></select>`;
function param(id) {
  const el = $(id);
  if (id === "simd") return Number(el.value);
  return Math.max(+el.min, Math.min(+el.max, Number(el.value) || 0));
}
const isSobel = () => $("operation").value.startsWith("sobel");
const isNeighborhood = () =>
  isSobel() || $("operation").value === "customFilter";
function buildPlans() {
  let mixed = 0;
  for (let i = 0; i < total(); i += GROUP) {
    const group = pixels.slice(i, i + GROUP);
    if (group.some(dark) && group.some((p) => !dark(p))) mixed++;
  }
  const fraction =
    $("operation").value === "branch" ? mixed / Math.ceil(total() / GROUP) : 0;
  const args = Object.fromEntries(specs.map(([id]) => [id, param(id)]));
  args.simd /= 32;
  args.lanes = Math.round(args.lanes);
  const N = total() * (ideal() ? 1 : Math.round(args.repeat));
  timing = estimate({
    ...args,
    N,
    cores: workers("cpu"),
    sms: workers("gpu"),
    mixed: fraction,
    bytesPerPixel: isNeighborhood() ? 40 : 8,
    resident: $("resident").checked,
  });
  const capacities = {
    cpu: workers("cpu") * Math.round(args.simd),
    gpu: workers("gpu") * Math.round(args.lanes),
  };
  for (const id of ["cpu", "gpu"]) {
    const t = timing[id];
    if (ideal()) {
      t.setup = 0;
      t.back = 0;
      t.compute = t.arithmetic;
    }
    t.end = t.setup + t.compute + t.back;
  }
  const end = Math.max(timing.cpu.end, timing.gpu.end);
  FRAMES = ideal()
    ? Math.max(
        1,
        Math.min(
          240,
          Math.ceil(
            end /
              Math.min(
                timing.cpu.compute / Math.ceil(total() / capacities.cpu),
                timing.gpu.compute / Math.ceil(total() / capacities.gpu),
              ),
          ),
        ),
      )
    : 240;
  plans = { divergence: mixed, end, capacities, N };
  for (const id of ["cpu", "gpu"]) {
    const t = timing[id],
      cap = capacities[id],
      batches = Math.ceil(total() / cap);
    plans[id] = Float64Array.from(
      { length: total() },
      (_, i) =>
        t.setup +
        t.compute *
          (ideal() ? Math.ceil((i + 1) / cap) / batches : (i + 1) / total()),
    );
    plans[id + "End"] = t.end;
  }
  for (const [id] of specs) {
    document.querySelector(`[data-param="${id}"]`).hidden =
      ideal() &&
      !["ops", "simd", "clock", "issue", "lanes", "gclock", "gissue"].includes(
        id,
      );
  }
  $("residentRow").hidden = ideal();
}
const now = () => (tick / FRAMES) * plans.end;
const steps = (id) => timing[id].end;
const completed = (id) => plans[id].reduce((sum, t) => sum + (t <= now()), 0);
const fmt = (v) => v.toLocaleString("en-US", { maximumSignificantDigits: 4 });
function transform(p) {
  const [r, g, b] = p;
  const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  switch ($("operation").value) {
    case "branch":
      return p.map((v) => Math.max(0, Math.min(255, v + (dark(p) ? 60 : -60))));
    case "gray":
      return [y, y, y];
    case "bright":
      return p.map((v) => Math.min(255, v + 60));
    case "threshold":
      return Array(3).fill(y >= 128 ? 255 : 0);
    default:
      return [255 - r, 255 - g, 255 - b];
  }
}
function render(id) {
  const c = $(id),
    ctx = c.getContext("2d");
  const unit = Math.min(8, 512 / n);
  c.width = c.height = n * unit;
  for (let i = 0; i < total(); i++) {
    const x = (i % n) * unit,
      y = Math.floor(i / n) * unit;
    ctx.fillStyle = `rgb(${(id !== "source" && plans[id][i] <= now() ? result[i] : pixels[i]).join(",")})`;
    ctx.fillRect(x, y, unit, unit);
    if (n <= 32) {
      ctx.strokeStyle = "rgba(130,150,180,.12)";
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x, y, unit, unit);
    }
    if (
      id !== "source" &&
      tick > 0 &&
      plans[id][i] <= now() &&
      plans[id][i] > now() - plans.end / FRAMES &&
      now() < timing[id].end
    ) {
      ctx.strokeStyle = id === "cpu" ? "#ffb76b" : "#69e5c1";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.75, y + 0.75, unit - 1.5, unit - 1.5);
    }
  }
}
function update() {
  const time = now();
  for (const id of ["cpu", "gpu"]) {
    const t = timing[id],
      done = completed(id),
      cap = plans.capacities[id],
      overall = Math.min(100, (time / t.end) * 100);
    let state =
      tick === 0
        ? "Ready"
        : time >= t.end
          ? "Done"
          : time < t.setup
            ? time < timing.transfer
              ? "Upload"
              : "Launch"
            : time < t.setup + t.compute
              ? "Compute"
              : "Download";
    $(id + "Badge").textContent =
      workers(id) +
      (id === "gpu" ? " groups" : " cores") +
      (ideal()
        ? ""
        : " · " +
          (t.memory >= t.arithmetic ? "Memory-bound" : "Compute-bound"));
    $(id + "Bar").style.width = overall + "%";
    const active = state === "Compute" ? Math.min(cap, total() - done) : 0;
    const groups = workers(id),
      width = id === "cpu" ? param("simd") / 32 : Math.round(param("lanes"));
    const shown = Math.min(groups, id === "cpu" ? 8 : 4);
    const key = [groups, width, shown].join(":");
    const box = $(id + "Units");
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.innerHTML = `<div class="unit-label">${groups} ${id === "cpu" ? "cores" : "SMs"} × ${width} ${id === "cpu" ? "pixel slots" : "lanes"} = <strong>${fmt(cap)}</strong>${shown < groups ? ` · showing ${shown} of ${groups}` : ""}</div><div class="arch-groups ${id}">${Array.from({ length: shown }, () => `<div class="arch-group" style="--cols:${id === "cpu" ? Math.min(width, 8) : 32}">${Array.from({ length: width }, () => "<i></i>").join("")}</div>`).join("")}</div>`;
    }
    box
      .querySelectorAll("i")
      .forEach((el, i) => el.classList.toggle("lit", i < active));
    $(id + "Stats").innerHTML = [
      ["Pixels done", `${done}/${total()}`],
      ["Parallel capacity", fmt(cap)],
      ["Time (µs)", fmt(Math.min(time, t.end))],
      ["Phase", state],
    ]
      .map(([a, b]) => `<div class="metric"><span>${a}</span><b>${b}</b></div>`)
      .join("");
    render(id);
  }
  if (isNeighborhood() && tick > 0 && tick < FRAMES) {
    const ctx = $("source").getContext("2d");
    render("source");
    const unit = $("source").width / n;
    for (const id of ["cpu", "gpu"]) {
      const t = timing[id],
        i = completed(id);
      if (i >= total() || time < t.setup || time >= t.setup + t.compute)
        continue;
      const x = i % n,
        y = Math.floor(i / n),
        a = Math.max(0, x - 1),
        b = Math.max(0, y - 1),
        w = Math.min(n - 1, x + 1) - a + 1,
        h = Math.min(n - 1, y + 1) - b + 1;
      ctx.strokeStyle = id === "cpu" ? "#ffb76b" : "#69e5c1";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(
        a * unit + 0.5,
        b * unit + 0.5,
        w * unit - 1,
        h * unit - 1,
      );
      ctx.setLineDash([]);
      ctx.strokeRect(x * unit + 0.5, y * unit + 0.5, unit - 1, unit - 1);
    }
  } else if (isNeighborhood()) render("source");
  const ratio = steps("cpu") / steps("gpu");
  $("speedup").textContent = fmt(Math.max(ratio, 1 / ratio)) + "×";
  $("capacityRatio").textContent =
    `GPU / CPU parallel capacity: ${fmt(plans.capacities.gpu / plans.capacities.cpu)}×`;
  $("formula").textContent =
    `CPU ${fmt(steps("cpu"))} · GPU ${fmt(steps("gpu"))} µs`;
  $("verdict").textContent =
    tick < FRAMES
      ? "Same image. Different parallel capacity."
      : ratio === 1
        ? "Equal estimated time"
        : (ratio > 1 ? "GPU" : "CPU") + " finishes first in this model";
  $("explanation").textContent = ideal()
    ? `CPU can handle up to ${fmt(plans.capacities.cpu)} pixels per modeled instruction batch; GPU up to ${fmt(plans.capacities.gpu)}. Data is ready on both processors; memory and setup costs are excluded.`
    : `${fmt(plans.N)} workload pixels · Processing speedup (CPU/GPU) ${fmt(timing.cpu.compute / timing.gpu.compute)}× · GPU transfer ${fmt(timing.transfer * 2)} µs · launch ${fmt(timing.launch)} µs. Preview shows aggregate progress.`;
  $("breakdown").textContent = ["cpu", "gpu"]
    .map((id) => {
      const t = timing[id];
      return `${id.toUpperCase()} (µs): arithmetic ${fmt(t.arithmetic)}, ${ideal() ? "memory and setup excluded" : `effective bandwidth ${fmt(t.bandwidth)} GB/s, memory ${fmt(t.memory)}, setup ${fmt(t.setup)}, return ${fmt(t.back)}`}, total ${fmt(t.end)}`;
    })
    .join("\n");
  $("start").textContent = running
    ? "Ⅱ Pause"
    : tick >= FRAMES
      ? "↻ Replay"
      : tick
        ? "▶ Resume"
        : "▶ Start";
  $("step").disabled = running || tick >= FRAMES;
}
function stop() {
  running = false;
  clearInterval(timer);
  timer = null;
}
function reset() {
  stop();
  tick = 0;
  const mode = $("operation").value,
    info = $("sobelInfo");
  info.hidden = !isNeighborhood();
  if (mode === "customFilter") {
    result = pixels.map((_, i) => customPixel(pixels, n, i));
    info.innerHTML = `<div class="custom-filter"><div class="custom-kernel">${customKernel.map((v, i) => `<input type="number" step="any" min="-1000" max="1000" aria-label="Kernel row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}" value="${v}">`).join("")}</div><div><b>Custom RGB filter</b><small>Weighted sum per channel, clipped to 0–255. Replicated borders.</small><button id="applyKernel">Apply filter</button></div></div>`;
    $("applyKernel").onclick = () => {
      const inputs = [...info.querySelectorAll("input")];
      if (!inputs.every((el) => el.value !== "" && el.checkValidity())) {
        inputs.find((el) => el.value === "" || !el.checkValidity()).focus();
        return;
      }
      customKernel = inputs.map((el) => Number(el.value));
      reset();
    };
  } else if (isSobel()) {
    const gray = pixels.map(([r, g, b]) =>
      Math.round(0.299 * r + 0.587 * g + 0.114 * b),
    );
    result = pixels.map((_, i) => sobelPixel(gray, n, i, mode));
    const kernel = (label, k) =>
      `<div><b>${label}</b><pre>${[0, 3, 6]
        .map((i) =>
          k
            .slice(i, i + 3)
            .map((v) => String(v).padStart(2))
            .join(" "),
        )
        .join("\n")}</pre></div>`;
    info.innerHTML = `<div class="kernels">${mode !== "sobelY" ? kernel("X", SOBEL_X) : ""}${mode !== "sobelX" ? kernel("Y", SOBEL_Y) : ""}</div><small>Each output reads a 3 × 3 neighborhood. Orange / teal: next CPU / GPU output; dashed: input neighborhood.</small>`;
  } else result = pixels.map(transform);
  buildPlans();
  $("status").textContent = "Ready to process";
  render("source");
  update();
}
function advance() {
  tick++;
  if (tick >= FRAMES) {
    stop();
    $("status").textContent = "Both processors finished";
  } else $("status").textContent = "Shared time: " + fmt(now()) + " µs";
  update();
}
function startTimer() {
  clearInterval(timer);
  timer = setInterval(advance, 1000 / Number($("speed").value));
}
// Render the master landscape once, with antialiased vector edges.
let sampleMaster = null;
function makeSampleMaster() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  ctx.scale(256, 256);
  const sky = ctx.createLinearGradient(0, 0, 0, 1);
  sky.addColorStop(0, "rgb(36,49,82)");
  sky.addColorStop(1, "rgb(81,94,147)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = "rgb(100,148,177)";
  ctx.beginPath();
  ctx.moveTo(0, 0.63);
  for (let i = 0; i <= 256; i++) {
    const x = i / 256;
    const y = Math.min(
      0.63 - Math.max(0, 0.3 - Math.abs(x - 0.3)),
      0.7 - Math.max(0, 0.34 - Math.abs(x - 0.76)),
    );
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1, 1);
  ctx.lineTo(0, 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgb(49,119,135)";
  ctx.beginPath();
  ctx.moveTo(0, 0.72);
  for (let i = 0; i <= 256; i++) {
    const x = i / 256;
    ctx.lineTo(x, 0.72 + Math.sin(x * 12) * 0.04);
  }
  ctx.lineTo(1, 1);
  ctx.lineTo(0, 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgb(255,190,105)";
  ctx.beginPath();
  ctx.arc(0.72, 0.23, Math.sqrt(0.009), 0, 2 * Math.PI);
  ctx.fill();
  return c;
}
function sample() {
  forgetUpload();
  if (!sampleMaster) sampleMaster = makeSampleMaster();
  originalImage = sampleMaster;
  pixels = uploadedPixels();
  reset();
}
function paint(x, y) {
  const radius = Number($("brushSize").value),
    hex = $("color").value;
  const ink = erase
    ? bg
    : [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let dy = 0; dy < radius; dy++)
    for (let dx = 0; dx < radius; dx++) {
      const a = x + dx - Math.floor(radius / 2),
        b = y + dy - Math.floor(radius / 2);
      if (a >= 0 && a < n && b >= 0 && b < n) pixels[b * n + a] = ink.slice();
    }
}
function point(e) {
  const r = $("source").getBoundingClientRect();
  return [
    Math.max(
      0,
      Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n)),
    ),
    Math.max(
      0,
      Math.min(n - 1, Math.floor(((e.clientY - r.top) / r.height) * n)),
    ),
  ];
}
$("source").addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || $("inspect").getAttribute("aria-pressed") === "true")
    return;
  drawing = true;
  $("source").setPointerCapture(e.pointerId);
  last = point(e);
  paint(...last);
  reset();
});
$("source").addEventListener("pointermove", (e) => {
  if (!drawing) return;
  const p = point(e),
    d = Math.max(Math.abs(p[0] - last[0]), Math.abs(p[1] - last[1]), 1);
  for (let i = 1; i <= d; i++)
    paint(
      Math.round(last[0] + ((p[0] - last[0]) * i) / d),
      Math.round(last[1] + ((p[1] - last[1]) * i) / d),
    );
  last = p;
  reset();
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  $("source").addEventListener(event, () => (drawing = false));
$("start").onclick = () => {
  if (running) {
    stop();
    $("status").textContent = "Paused";
    update();
    return;
  }
  if (tick >= FRAMES) reset();
  running = true;
  $("status").textContent = "Processing…";
  update();
  startTimer();
};
$("step").onclick = advance;
$("reset").onclick = reset;
$("sample").onclick = sample;
$("clear").onclick = () => {
  forgetUpload();
  pixels = Array.from({ length: total() }, () => bg.slice());
  reset();
};
$("brush").onclick = () => setErase(false);
$("eraser").onclick = () => setErase(true);
function setErase(v) {
  $("inspect").setAttribute("aria-pressed", "false");
  erase = v;
  $("brush").setAttribute("aria-pressed", !v);
  $("eraser").setAttribute("aria-pressed", v);
}
$("color").oninput = () => setErase(false);
$("mode").onchange = reset;
$("operation").onchange = () => {
  $("ops").value = {
    invert: 4,
    gray: 6,
    bright: 6,
    threshold: 7,
    branch: 9,
    sobelX: 48,
    sobelY: 48,
    sobelXY: 64,
    customFilter: 54,
  }[$("operation").value];
  reset();
};
for (const id of ["cpuWorkers", "gpuWorkers"])
  $(id).onchange = () => {
    $("preset").value = "custom";
    reset();
  };
$("preset").onchange = () => {
  const p = {
    learning: [4, 4],
    entry: [4, 20],
    gaming: [8, 46],
    high: [16, 128],
  }[$("preset").value];
  if (!p) return;
  $("cpuWorkers").value = p[0];
  $("gpuWorkers").value = p[1];
  $("simd").value = 256;
  $("lanes").value = 128;
  reset();
};
$("size").onchange = () => {
  const old = n,
    prev = pixels;
  n = Number($("size").value);
  pixels = originalImage
    ? uploadedPixels()
    : Array.from({ length: total() }, (_, i) =>
        prev[
          Math.floor((Math.floor(i / n) * old) / n) * old +
            Math.floor(((i % n) * old) / n)
        ].slice(),
      );
  reset();
};
$("speed").oninput = () => {
  $("speedLabel").textContent = $("speed").value + " frames/s";
  if (running) startTimer();
};
$("upload").onchange = async () => {
  const f = $("upload").files[0];
  if (!f) return;
  if (f.size > 15000000) {
    $("status").textContent = "Choose an image smaller than 15 MB";
    return;
  }
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    forgetUpload();
    originalImage = img;
    pixels = uploadedPixels();
    reset();
  } catch {
    $("status").textContent = "Unable to read this image";
  } finally {
    URL.revokeObjectURL(url);
    $("upload").value = "";
  }
};
$("settings").onclick = () => {
  stop();
  update();
  $("modelDialog").showModal();
};
for (const [id] of specs)
  $(id).onchange = () => {
    $(id).value = param(id);
    if (["simd", "lanes"].includes(id)) $("preset").value = "custom";
    reset();
  };
$("resident").onchange = reset;
sample();
