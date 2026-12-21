/* ==========================================================================
   beStudio Pro: Custom Color Picker System
   2D Saturation/Value canvas, Hue + Alpha sliders, HEX/RGB/HSL, EyeDropper,
   Master Theme Palette swatches, and Recent Colors. Zero native color inputs.
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  let activeCallback = null;
  let activeTokenCallback = null;
  let currentH = 0, currentS = 0, currentV = 90, currentA = 1;
  let colorFormat = "hex"; // hex | rgb | hsl

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function hsvToRgb(h, s, v) {
    s /= 100; v /= 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : (d / max) * 100;
    return [Math.round(h), Math.round(s), Math.round(max * 100)];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0, s = 0, l = (max + min) / 2;
    if (d !== 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((x) => clamp(x, 0, 255).toString(16).padStart(2, "0")).join("");
  }

  function parseAnyColor(str) {
    if (!str || typeof str !== "string") return { r: 228, g: 228, b: 231, a: 1 };
    const s = str.trim();
    if (s.startsWith("#")) {
      let h = s.slice(1);
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      if (h.length === 6 || h.length === 8) {
        const r = parseInt(h.slice(0, 2), 16) || 0;
        const g = parseInt(h.slice(2, 4), 16) || 0;
        const b = parseInt(h.slice(4, 6), 16) || 0;
        const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
        return { r, g, b, a };
      }
    }
    const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (m) return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] !== undefined ? Number(m[4]) : 1 };
    return { r: 228, g: 228, b: 231, a: 1 };
  }

  function currentColorString() {
    const [r, g, b] = hsvToRgb(currentH, currentS, currentV);
    if (currentA < 0.995) {
      return `rgba(${r}, ${g}, ${b}, ${Number(currentA.toFixed(2))})`;
    }
    return rgbToHex(r, g, b);
  }

  function formattedInputString() {
    const [r, g, b] = hsvToRgb(currentH, currentS, currentV);
    if (colorFormat === "rgb") {
      return currentA < 0.995 ? `rgba(${r}, ${g}, ${b}, ${currentA.toFixed(2)})` : `rgb(${r}, ${g}, ${b})`;
    }
    if (colorFormat === "hsl") {
      const [hh, ss, ll] = rgbToHsl(r, g, b);
      return currentA < 0.995 ? `hsla(${hh}, ${ss}%, ${ll}%, ${currentA.toFixed(2)})` : `hsl(${hh}, ${ss}%, ${ll}%)`;
    }
    return currentColorString();
  }

  function drawSVCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const [hr, hg, hb] = hsvToRgb(currentH, 100, 100);
    ctx.fillStyle = `rgb(${hr},${hg},${hb})`;
    ctx.fillRect(0, 0, w, h);

    const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
    whiteGrad.addColorStop(0, "#ffffff");
    whiteGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, w, h);

    const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
    blackGrad.addColorStop(0, "rgba(0,0,0,0)");
    blackGrad.addColorStop(1, "#000000");
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, w, h);
  }

  function recordRecentColor(val) {
    const list = (BS.state.recentColors || []).filter((c) => c !== val);
    list.unshift(val);
    BS.state.recentColors = list.slice(0, 8);
    try { localStorage.setItem("bs_recent_colors", JSON.stringify(BS.state.recentColors)); } catch (_) {}
  }

  BS.colorPicker = {
    open(anchorEl, initialColor, onChange, options = {}) {
      const pop = document.getElementById("custom-color-picker");
      if (!pop || !anchorEl) return;

      activeCallback = onChange;
      activeTokenCallback = options.onSelectToken || null;

      // Resolve CSS var() if passed
      let resolved = initialColor;
      if (typeof initialColor === "string" && initialColor.startsWith("var(")) {
        const varName = initialColor.slice(4, -1).trim();
        resolved = BS.state.project.tokens?.[varName] || "#e4e4e7";
      }
      const parsed = parseAnyColor(resolved);
      const [h, s, v] = rgbToHsv(parsed.r, parsed.g, parsed.b);
      currentH = h;
      currentS = s;
      currentV = v;
      currentA = parsed.a;

      renderPopover(pop, options);

      pop.hidden = false;
      const rect = anchorEl.getBoundingClientRect();
      const pw = 252;
      const ph = pop.offsetHeight || 330;
      const left = clamp(rect.left + rect.width - pw, 10, window.innerWidth - pw - 10);
      const top = rect.bottom + ph + 10 < window.innerHeight ? rect.bottom + 6 : Math.max(54, rect.top - ph - 6);
      pop.style.left = `${Math.round(left)}px`;
      pop.style.top = `${Math.round(top)}px`;
    },

    close() {
      const pop = document.getElementById("custom-color-picker");
      if (pop) pop.hidden = true;
      activeCallback = null;
      activeTokenCallback = null;
    },

    makeTrigger(colorValue, label = "Pick color") {
      const display = colorValue || "none";
      const bg = colorValue || "transparent";
      return `<button type="button" class="swatch-trigger" aria-label="${BS.esc(label)}" title="${BS.esc(label)}">
        <span class="swatch-chip" style="background:${BS.esc(bg)};"></span>
        <span>${BS.esc(display.length > 14 ? display.slice(0, 14) + "..." : display)}</span>
      </button>`;
    }
  };

  function renderPopover(pop, options) {
    const tokens = BS.state.project.tokens || {};
    const customSwatches = BS.state.project.customPalette || [];
    const masterList = [
      { name: "Canvas bg", token: "--c-bg", val: tokens["--c-bg"] || "#0c0c0e" },
      { name: "Surface", token: "--c-surface", val: tokens["--c-surface"] || "#141417" },
      { name: "Surface alt", token: "--c-surface-alt", val: tokens["--c-surface-alt"] || "#1c1c21" },
      { name: "Border", token: "--c-border", val: tokens["--c-border"] || "#27272d" },
      { name: "Text", token: "--c-text", val: tokens["--c-text"] || "#e4e4e7" },
      { name: "Muted text", token: "--c-text-muted", val: tokens["--c-text-muted"] || "#9898a2" },
      { name: "Primary", token: "--c-primary", val: tokens["--c-primary"] || "#e4e4e7" },
      { name: "Primary ink", token: "--c-primary-ink", val: tokens["--c-primary-ink"] || "#121214" },
      ...customSwatches.map((s) => ({ name: s.name, token: s.token, val: s.value }))
    ];
    const recent = BS.state.recentColors || [];
    const hasEyeDropper = typeof window.EyeDropper === "function";

    pop.innerHTML = `
      <div class="cp-sv-wrap" id="cp-sv-wrap">
        <canvas class="cp-sv-canvas" id="cp-sv-canvas" width="228" height="132"></canvas>
        <div class="cp-sv-thumb" id="cp-sv-thumb"></div>
      </div>

      <div class="cp-sliders">
        <input type="range" id="cp-hue" class="cp-hue-range" min="0" max="360" value="${currentH}" aria-label="Hue">
        <input type="range" id="cp-alpha" class="cp-alpha-range" min="0" max="1" step="0.01" value="${currentA}" aria-label="Opacity">
      </div>

      <div class="cp-input-row">
        <div class="cp-preview-dot" id="cp-preview-dot"></div>
        <input type="text" id="cp-text-inp" class="field-input mono-nums" style="height:26px;font-size:11px;" value="${BS.esc(formattedInputString())}" aria-label="Color value">
        <button type="button" class="pill-btn pill-btn-sm" id="cp-fmt-btn" title="Switch HEX / RGB / HSL" style="padding:0 7px;">${colorFormat}</button>
        ${hasEyeDropper ? `<button type="button" class="icon-btn icon-btn-xs" id="cp-eyedrop" aria-label="Pick color from screen" title="Eyedropper">
          <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M10.8 2.8l2.4 2.4-1.4 1.4-2.4-2.4 1.4-1.4zM9.4 4.2L3.5 10.1V12.5h2.4l5.9-5.9-2.4-2.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>
        </button>` : ""}
      </div>

      <div>
        <div class="cp-palette-label">Master theme palette</div>
        <div class="cp-swatches" id="cp-master-swatches">
          ${masterList.map((sw) => `
            <button type="button" class="cp-swatch" data-cp-val="${BS.esc(sw.val)}" data-cp-tok="${BS.esc(sw.token || "")}" style="background:${BS.esc(sw.val)};" title="${BS.esc(sw.name)} (${BS.esc(sw.val)})" aria-label="${BS.esc(sw.name)}"></button>
          `).join("")}
        </div>
      </div>

      ${recent.length ? `
        <div>
          <div class="cp-palette-label">Recent</div>
          <div class="cp-swatches" id="cp-recent-swatches">
            ${recent.map((c) => `<button type="button" class="cp-swatch" data-cp-val="${BS.esc(c)}" style="background:${BS.esc(c)};" title="${BS.esc(c)}" aria-label="${BS.esc(c)}"></button>`).join("")}
          </div>
        </div>
      ` : ""}

      ${options.allowClear ? `
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="reset-link-btn" id="cp-clear-btn">Clear color</button>
        </div>
      ` : ""}
    `;

    const svWrap = pop.querySelector("#cp-sv-wrap");
    const svCanvas = pop.querySelector("#cp-sv-canvas");
    const svThumb = pop.querySelector("#cp-sv-thumb");
    const hueInp = pop.querySelector("#cp-hue");
    const alphaInp = pop.querySelector("#cp-alpha");
    const textInp = pop.querySelector("#cp-text-inp");
    const previewDot = pop.querySelector("#cp-preview-dot");
    const fmtBtn = pop.querySelector("#cp-fmt-btn");

    function updateVisuals(emit = true) {
      drawSVCanvas(svCanvas);
      svThumb.style.left = `${currentS}%`;
      svThumb.style.top = `${100 - currentV}%`;
      const [r, g, b] = hsvToRgb(currentH, currentS, currentV);
      alphaInp.style.setProperty("--cp-solid", rgbToHex(r, g, b));
      const col = currentColorString();
      previewDot.style.background = col;
      textInp.value = formattedInputString();
      if (emit && activeCallback) {
        activeCallback(col);
      }
    }

    updateVisuals(false);

    function pickFromPointer(e) {
      const rect = svWrap.getBoundingClientRect();
      currentS = clamp(Math.round(((e.clientX - rect.left) / rect.width) * 100), 0, 100);
      currentV = clamp(Math.round((1 - (e.clientY - rect.top) / rect.height) * 100), 0, 100);
      updateVisuals(true);
    }

    svWrap.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      pickFromPointer(e);
      const onMove = (ev) => pickFromPointer(ev);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        recordRecentColor(currentColorString());
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });

    hueInp.addEventListener("input", () => {
      currentH = Number(hueInp.value);
      updateVisuals(true);
    });
    hueInp.addEventListener("change", () => recordRecentColor(currentColorString()));

    alphaInp.addEventListener("input", () => {
      currentA = Number(alphaInp.value);
      updateVisuals(true);
    });

    textInp.addEventListener("change", () => {
      const p = parseAnyColor(textInp.value);
      const [h, s, v] = rgbToHsv(p.r, p.g, p.b);
      currentH = h; currentS = s; currentV = v; currentA = p.a;
      hueInp.value = String(h);
      alphaInp.value = String(p.a);
      updateVisuals(true);
      recordRecentColor(currentColorString());
    });

    fmtBtn.addEventListener("click", () => {
      colorFormat = colorFormat === "hex" ? "rgb" : colorFormat === "rgb" ? "hsl" : "hex";
      fmtBtn.textContent = colorFormat;
      textInp.value = formattedInputString();
    });

    pop.querySelector("#cp-eyedrop")?.addEventListener("click", async () => {
      try {
        const res = await new window.EyeDropper().open();
        if (res?.sRGBHex) {
          const p = parseAnyColor(res.sRGBHex);
          const [h, s, v] = rgbToHsv(p.r, p.g, p.b);
          currentH = h; currentS = s; currentV = v; currentA = 1;
          hueInp.value = String(h);
          alphaInp.value = "1";
          updateVisuals(true);
          recordRecentColor(res.sRGBHex);
        }
      } catch (_) {}
    });

    pop.querySelectorAll(".cp-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        const val = sw.dataset.cpVal;
        const tok = sw.dataset.cpTok;
        const p = parseAnyColor(val);
        const [h, s, v] = rgbToHsv(p.r, p.g, p.b);
        currentH = h; currentS = s; currentV = v; currentA = p.a;
        hueInp.value = String(h);
        alphaInp.value = String(p.a);
        updateVisuals(false);
        if (tok && activeTokenCallback) activeTokenCallback(`var(${tok})`, val);
        else if (activeCallback) activeCallback(val);
        recordRecentColor(val);
        BS.playSound("click");
      });
    });

    pop.querySelector("#cp-clear-btn")?.addEventListener("click", () => {
      if (activeCallback) activeCallback("");
      BS.colorPicker.close();
    });
  }

  document.addEventListener("pointerdown", (e) => {
    const pop = document.getElementById("custom-color-picker");
    if (!pop || pop.hidden) return;
    if (!pop.contains(e.target) && !e.target.closest(".swatch-trigger") && !e.target.closest('[data-fmt="foreColor"]')) {
      BS.colorPicker.close();
    }
  });
})();
