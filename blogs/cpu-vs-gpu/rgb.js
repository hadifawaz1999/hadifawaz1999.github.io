"use strict";
(() => {
  const rgb = (p) => `rgb(${p.join(",")})`,
    hex = (p) =>
      "#" +
      p
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase(),
    luma = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
  let selected = 0,
    mix = [255, 186, 105],
    tab = "channels";
  const dialog = $("rgbDialog"),
    tip = $("pixelTip");
  function switchTab(t) {
    tab = t;
    for (const b of dialog.querySelectorAll("[data-tab]"))
      b.setAttribute("aria-pressed", b.dataset.tab === t);
    for (const k of ["mix", "channels"]) $("rgb-" + k).hidden = k !== t;
    if (t === "mix") drawMix();
    if (t === "channels") drawChannels();
  }
  function open(t) {
    stop();
    update();
    tip.hidden = true;
    clearMarkers();
    switchTab(t);
    if (!dialog.open) dialog.showModal();
  }
  for (const b of dialog.querySelectorAll("[data-tab]"))
    b.onclick = () => switchTab(b.dataset.tab);
  $("rgbOpen").onclick = () => {
    mix = [1, 3, 5].map((i) => parseInt($("color").value.slice(i, i + 2), 16));
    zoomIndex = Math.floor(n / 2) * n + Math.floor(n / 2);
    open("channels");
  };
  $("rgbSliders").innerHTML = ["Red", "Green", "Blue"]
    .map(
      (c, i) =>
        `<label>${c}<input type="range" min="0" max="255" id="mix${i}" style="accent-color:${["#ff5050", "#44dd66", "#558aff"][i]}"><output id="mixValue${i}"></output></label>`,
    )
    .join("");
  for (let i = 0; i < 3; i++)
    $("mix" + i).oninput = (e) => {
      mix[i] = +e.target.value;
      drawMix();
    };
  function drawMix() {
    const c = $("rgbCircles"),
      ctx = c.getContext("2d");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = "lighter";
    [
      [104, 83],
      [176, 83],
      [140, 145],
    ].forEach(([x, y], i) => {
      const p = [0, 0, 0];
      p[i] = mix[i];
      ctx.fillStyle = rgb(p);
      ctx.beginPath();
      ctx.arc(x, y, 69, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 3; i++) {
      $("mix" + i).value = mix[i];
      $("mixValue" + i).textContent = mix[i];
    }
    $("rgbPreview").style.background = rgb(mix);
    $("subResult").style.background = rgb(mix);
    $("rgbCode").textContent = `RGB(${mix.join(", ")}) · ${hex(mix)}`;
    $("subpixels").innerHTML = mix
      .map((v, i) => {
        const p = [0, 0, 0];
        p[i] = v;
        return `<i style="background:${rgb(p)}"></i>`;
      })
      .join("");
  }
  $("useInk").onclick = () => {
    $("color").value = hex(mix).toLowerCase();
    setErase(false);
    dialog.close();
  };
  $("inspect").onclick = () => {
    setErase(false);
    $("inspect").setAttribute("aria-pressed", "true");
    $("brush").setAttribute("aria-pressed", "false");
  };
  function index(e, id) {
    const r = $(id).getBoundingClientRect();
    return (
      Math.min(
        n - 1,
        Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * n)),
      ) *
        n +
      Math.min(
        n - 1,
        Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n)),
      )
    );
  }
  let hover = null,
    lastKey = "";
  const markers = canvases.map((id) => {
    const m = document.createElement("div");
    m.className = "inspect-marker marker-" + id;
    m.hidden = true;
    document.body.append(m);
    return m;
  });
  const finished = () => tick >= FRAMES;
  function clearMarkers() {
    markers.forEach((m) => (m.hidden = true));
  }
  function showMarkers() {
    markers.forEach((m, i) => {
      const c = $(canvases[i]),
        r = c.getBoundingClientRect();
      const w = (r.width - 2 * c.clientLeft) / n,
        h = (r.height - 2 * c.clientTop) / n;
      m.hidden = i > 0 && !finished();
      m.style.left = r.left + c.clientLeft + (selected % n) * w + "px";
      m.style.top = r.top + c.clientTop + Math.floor(selected / n) * h + "px";
      m.style.width = w + "px";
      m.style.height = h + "px";
    });
  }

  function refreshTip() {
    if (
      !hover ||
      drawing ||
      dialog.open ||
      $("modelDialog").open ||
      $("inspect").getAttribute("aria-pressed") !== "true"
    ) {
      tip.hidden = true;
      lastKey = "";
      clearMarkers();
      return;
    }
    selected = index(hover, hover.id);
    const key = JSON.stringify([
      selected,
      n,
      finished(),
      $("operation").value,
      pixels[selected],
      result[selected],
      isNeighborhood() ? customKernel : null,
    ]);
    if (key !== lastKey) {
      inspectPixel();
      lastKey = key;
    }
    tip.hidden = false;
    showMarkers();
    const x = hover.clientX,
      y = hover.clientY;
    tip.style.left =
      Math.max(
        4,
        Math.min(
          innerWidth - tip.offsetWidth - 4,
          x + 18 + tip.offsetWidth > innerWidth
            ? x - tip.offsetWidth - 18
            : x + 18,
        ),
      ) + "px";
    tip.style.top =
      Math.max(
        4,
        Math.min(
          innerHeight - tip.offsetHeight - 4,
          y + 18 + tip.offsetHeight > innerHeight
            ? y - tip.offsetHeight - 18
            : y + 18,
        ),
      ) + "px";
  }
  for (const id of canvases) {
    for (const event of ["pointermove", "pointerdown", "pointerenter"])
      $(id).addEventListener(event, (e) => {
        hover = { id, clientX: e.clientX, clientY: e.clientY };
        refreshTip();
      });
    $(id).addEventListener("pointerleave", () => {
      hover = null;
      refreshTip();
    });
  }
  for (const id of ["brush", "eraser", "color"])
    $(id).addEventListener("click", () => {
      hover = null;
      refreshTip();
    });
  window.addEventListener("blur", () => {
    hover = null;
    refreshTip();
  });
  window.addEventListener("resize", refreshTip);
  window.addEventListener("scroll", refreshTip, true);
  const originalUpdate = update;
  update = function () {
    originalUpdate();
    refreshTip();
  };
  function inspectPixel() {
    selected = Math.min(selected, total() - 1);
    const p = pixels[selected],
      q = result[selected],
      op = $("operation").value,
      y = luma(p);
    $("pixelPosition").textContent =
      `Pixel (${selected % n}, ${Math.floor(selected / n)}) · ${$("operation").selectedOptions[0].textContent}`;
    $("pixelCompare").innerHTML = (
      finished()
        ? [
            ["Input", p],
            ["Output", q],
          ]
        : [["Input", p]]
    )
      .map(
        ([label, v]) =>
          `<div><b>${label}</b><div class="rgb-preview" style="background:${rgb(v)}"></div><p>${hex(v)} · RGB(${v.join(", ")})</p>${v.map((a, i) => `<div class="rgb-bar"><span>${"RGB"[i]}</span><div class="rgb-track"><i class="channel-${i}" style="width:${(a / 255) * 100}%"></i></div><span>${a}</span></div>`).join("")}</div>`,
      )
      .join("");
    $("pixelCompare").classList.toggle("input-only", !finished());
    $("pixelMath").hidden = !finished();
    if (!finished()) {
      $("pixelMath").innerHTML = "";
      return;
    }
    let math = "";
    if (op === "customFilter") {
      const sums = customSums(pixels, n, selected);
      math =
        `<p>3 × 3 weighted sum per RGB channel</p><pre>${[0, 3, 6].map((i) => customKernel.slice(i, i + 3).join(" ")).join("\n")}</pre>` +
        sums
          .map((v, i) => `${"RGB"[i]}: ${Number(v.toFixed(3))} → ${q[i]}`)
          .join("<br>");
    } else if (op.startsWith("sobel")) {
      const vals = [];
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          vals.push(
            Math.round(
              luma(
                pixels[
                  Math.max(0, Math.min(n - 1, Math.floor(selected / n) + dy)) *
                    n +
                    Math.max(0, Math.min(n - 1, (selected % n) + dx))
                ],
              ),
            ),
          );
      const gx = vals.reduce((s, v, i) => s + v * SOBEL_X[i], 0),
        gy = vals.reduce((s, v, i) => s + v * SOBEL_Y[i], 0);
      math = `<p>Grayscale neighborhood (replicated borders)</p><pre>${[0, 3, 6]
        .map((i) =>
          vals
            .slice(i, i + 3)
            .map((v) => String(v).padStart(3))
            .join(" "),
        )
        .join(
          "\n",
        )}</pre><p>${op !== "sobelY" ? `Gx = ${gx} ` : ""}${op !== "sobelX" ? `Gy = ${gy}` : ""} → clipped ${op === "sobelXY" ? "magnitude" : "absolute gradient"} = ${q[0]}</p>`;
    } else if (op === "invert")
      math = p.map((v, i) => `${"RGB"[i]}: 255 − ${v} = ${q[i]}`).join("<br>");
    else if (op === "bright" || op === "branch") {
      const d = op === "bright" || y < 128 ? 60 : -60;
      math =
        (op === "branch"
          ? `Brightness = ${y.toFixed(2)}; adjustment = ${d}<br>`
          : "") +
        p
          .map(
            (v, i) =>
              `${"RGB"[i]}: clip(${v} ${d < 0 ? "−" : "+"} 60) = ${q[i]}`,
          )
          .join("<br>");
    } else
      math = `Y = 0.299 × ${p[0]} + 0.587 × ${p[1]} + 0.114 × ${p[2]} = ${y.toFixed(2)} → ${Math.round(y)}${op === "threshold" ? `<br>Compare with 128 → ${q[0]}` : ""}`;
    $("pixelMath").innerHTML = math;
  }

  $("channelGrid").innerHTML = ["Red", "Green", "Blue", "Combined"]
    .map(
      (v, i) =>
        `<div><label>${i < 3 ? `<input type="checkbox" id="channel${i}" checked>` : ""}${v}</label><canvas id="channelCanvas${i}" aria-label="${v} channel"></canvas></div>`,
    )
    .join("");
  for (let i = 0; i < 3; i++) $("channel" + i).onchange = drawChannels;
  function drawChannels() {
    for (let k = 0; k < 4; k++) {
      const c = $("channelCanvas" + k);
      c.width = c.height = n;
      const ctx = c.getContext("2d");
      pixels.forEach((p, i) => {
        ctx.fillStyle = rgb(
          k < 3
            ? Array(3).fill(p[k])
            : p.map((v, j) => ($("channel" + j).checked ? v : 0)),
        );
        ctx.fillRect(i % n, Math.floor(i / n), 1, 1);
      });
    }
    if (!$("screenZoom").hidden) drawZoom();
  }
  let zoomIndex = 0;
  function drawZoom() {
    const c = $("screenZoom"),
      ctx = c.getContext("2d");
    ctx.fillStyle = "#080b10";
    ctx.fillRect(0, 0, c.width, c.height);
    const x = Math.max(0, Math.min(n - 6, (zoomIndex % n) - 2)),
      y = Math.max(0, Math.min(n - 3, Math.floor(zoomIndex / n) - 1));
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 3; b++) {
        const p = pixels[(y + b) * n + x + a];
        for (let j = 0; j < 3; j++) {
          const v = [0, 0, 0];
          v[j] = $("channel" + j).checked ? p[j] : 0;
          ctx.fillStyle = rgb(v);
          ctx.fillRect(a * 60 + j * 20 + 2, b * 60 + 3, 16, 54);
        }
      }
  }
  const combined = $("channelCanvas3");
  function followZoom(e) {
    const r = combined.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(
        n - 1,
        Math.floor(
          ((e.clientX - r.left - combined.clientLeft) / combined.clientWidth) *
            n,
        ),
      ),
    );
    const y = Math.max(
      0,
      Math.min(
        n - 1,
        Math.floor(
          ((e.clientY - r.top - combined.clientTop) / combined.clientHeight) *
            n,
        ),
      ),
    );
    const next = y * n + x;
    if (next !== zoomIndex) {
      zoomIndex = next;
      drawZoom();
    }
  }
  combined.addEventListener("pointermove", followZoom);
  combined.addEventListener("pointerdown", followZoom);
  combined.addEventListener("pointerenter", followZoom);
})();
