/* ==========================================================================
   beStudio Pro: Advanced Typography Engine (Character + Paragraph + Google Fonts)
   Includes Superscript, Subscript, Custom Color Picker, Drop Cap & Multi-Column.
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  let savedRange = null;

  BS.formatting = {
    init() {
      const bar = document.getElementById("floating-format-bar");
      const root = document.getElementById("canvas-root");
      const blockSelect = document.getElementById("fmt-block-type");
      const linkPop = document.getElementById("link-popover");
      const linkUrl = document.getElementById("link-url-input");
      const linkNewTab = document.getElementById("link-new-tab");
      const btnLinkApply = document.getElementById("btn-link-apply");
      const btnLinkRemove = document.getElementById("btn-link-remove");

      if (!bar || !root) return;

      document.addEventListener("selectionchange", () => {
        if (BS.state.mode === "preview") { bar.hidden = true; return; }
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
          if (linkPop?.hidden && document.getElementById("custom-color-picker")?.hidden) bar.hidden = true;
          return;
        }
        const range = sel.getRangeAt(0);
        const container = range.commonAncestorContainer;
        const el = container.nodeType === 1 ? container : container.parentElement;
        if (!el || !root.contains(el)) {
          if (linkPop?.hidden) bar.hidden = true;
          return;
        }
        savedRange = range.cloneRange();
        positionBar(bar, range.getBoundingClientRect());
        syncBarState(el, blockSelect);
      });

      bar.addEventListener("mousedown", (e) => {
        if (e.target.tagName !== "INPUT" && e.target.tagName !== "SELECT") e.preventDefault();
      });

      if (blockSelect) {
        blockSelect.addEventListener("change", () => {
          restoreSelection();
          document.execCommand("formatBlock", false, blockSelect.value);
          BS.canvas.syncHTMLFromDOM(true);
          BS.playSound("click");
        });
      }

      bar.querySelectorAll("[data-fmt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cmd = btn.dataset.fmt;
          restoreSelection();

          if (cmd === "bold") {
            wrapSelectionWith("span", { style: "font-weight: 500; color: var(--c-text);" });
          } else if (cmd === "inlineCode") {
            wrapSelectionWith("code");
          } else if (cmd === "highlight") {
            wrapSelectionWith("mark");
          } else if (cmd === "superscript") {
            document.execCommand("superscript", false, null);
          } else if (cmd === "subscript") {
            document.execCommand("subscript", false, null);
          } else if (cmd === "foreColor") {
            BS.colorPicker.open(btn, "#e4e4e7", (col) => {
              restoreSelection();
              if (col) document.execCommand("foreColor", false, col);
              BS.canvas.syncHTMLFromDOM(true);
            }, {
              onSelectToken: (cssVar) => {
                restoreSelection();
                wrapSelectionWith("span", { style: `color: ${cssVar};` });
                BS.canvas.syncHTMLFromDOM(true);
              }
            });
            return;
          } else if (cmd === "link") {
            if (!linkPop) return;
            const anchor = getClosestAnchor();
            if (linkUrl) linkUrl.value = anchor ? anchor.getAttribute("href") || "" : "https://";
            if (linkNewTab) linkNewTab.checked = anchor ? anchor.target === "_blank" : true;
            linkPop.hidden = !linkPop.hidden;
            if (!linkPop.hidden) linkUrl?.focus();
            return;
          } else if (cmd === "clear") {
            document.execCommand("removeFormat", false, null);
          } else {
            document.execCommand(cmd, false, null);
          }
          BS.canvas.syncHTMLFromDOM(true);
          BS.playSound("click");
        });
      });

      btnLinkApply?.addEventListener("click", () => {
        const url = (linkUrl?.value || "").trim();
        restoreSelection();
        if (url) {
          document.execCommand("createLink", false, url);
          const anchor = getClosestAnchor();
          if (anchor) {
            if (linkNewTab?.checked) { anchor.setAttribute("target", "_blank"); anchor.setAttribute("rel", "noopener noreferrer"); }
            else { anchor.removeAttribute("target"); anchor.removeAttribute("rel"); }
          }
        }
        if (linkPop) linkPop.hidden = true;
        BS.canvas.syncHTMLFromDOM(true);
        BS.playSound("snap");
      });

      btnLinkRemove?.addEventListener("click", () => {
        restoreSelection();
        document.execCommand("unlink", false, null);
        if (linkPop) linkPop.hidden = true;
        BS.canvas.syncHTMLFromDOM(true);
      });

      document.addEventListener("pointerdown", (e) => {
        const cp = document.getElementById("custom-color-picker");
        if (!bar.contains(e.target) && !root.contains(e.target) && (!cp || !cp.contains(e.target))) {
          bar.hidden = true;
          if (linkPop) linkPop.hidden = true;
        }
      });

      BS.workspace.registerPanel("format", renderFormatPanel);
    }
  };

  function positionBar(bar, rect) {
    bar.hidden = false;
    const bw = bar.offsetWidth || 500;
    const bh = bar.offsetHeight || 36;
    const left = Math.max(12, Math.min(window.innerWidth - bw - 12, rect.left + rect.width / 2 - bw / 2));
    const top = rect.top - bh - 10 > 54 ? rect.top - bh - 10 : rect.bottom + 10;
    bar.style.left = `${Math.round(left)}px`;
    bar.style.top = `${Math.round(top)}px`;
  }

  function syncBarState(el, select) {
    if (!select) return;
    const blk = el.closest("h1,h2,h3,p,blockquote,pre");
    if (blk && Array.from(select.options).some((o) => o.value === blk.tagName)) select.value = blk.tagName;
  }

  function restoreSelection() {
    if (!savedRange) return;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }

  function wrapSelectionWith(tag, attrs = {}) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const wrapper = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => wrapper.setAttribute(k, v));
    try { range.surroundContents(wrapper); }
    catch (_) { wrapper.appendChild(range.extractContents()); range.insertNode(wrapper); }
  }

  function getClosestAnchor() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const node = sel.anchorNode;
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    return el ? el.closest("a") : null;
  }

  /* ------------------------------------------------------------------------
     Dedicated Typography Panel (Google Fonts + Character + Paragraph Advanced)
     ------------------------------------------------------------------------ */
  function renderFormatPanel(container) {
    const el = BS.state.selectedEl;
    if (!el) {
      container.innerHTML = `<div class="empty-state-box"><p class="panel-muted">Select any heading, paragraph, or text element on the canvas for full character, paragraph, and Google Fonts controls.</p></div>`;
      return;
    }

    const cs = window.getComputedStyle(el);
    const availFonts = BS.getAvailableFonts();
    const curFont = (el.style.fontFamily || "").replace(/['"]/g, "").split(",")[0].trim();
    const curLh = parseFloat(el.style.lineHeight) || Number((parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1.45).toFixed(2));
    const curLs = parseFloat(el.style.letterSpacing) || 0;
    const curWs = parseFloat(el.style.wordSpacing) || 0;
    const curMeasure = el.style.maxWidth?.endsWith("ch") ? parseInt(el.style.maxWidth, 10) : 65;
    const curFluid = (el.style.fontSize || "").includes("clamp");
    const curWeight = el.style.fontWeight || cs.fontWeight || "400";
    const curAlign = el.style.textAlign || cs.textAlign || "left";
    const curIndent = parseFloat(el.style.textIndent) || 0;
    const curCols = parseInt(el.style.columnCount, 10) || 1;
    const curColGap = parseInt(el.style.columnGap, 10) || 24;
    const curWrap = el.style.textWrap || "pretty";
    const curHyphens = el.style.hyphens || "none";
    const curUnderThick = parseInt(el.style.textDecorationThickness, 10) || 1;
    const curUnderOff = parseInt(el.style.textUnderlineOffset, 10) || 3;
    const curColor = el.style.color || cs.color || "#e4e4e7";
    const fvs = el.style.fontVariantNumeric || "";

    container.innerHTML = `
      <!-- Google Fonts Library Integration -->
      <div class="panel-section">
        <div class="panel-heading"><span>Google Fonts loader</span><span class="layer-tag">&lt;${el.tagName.toLowerCase()}&gt;</span></div>
        <div style="display:flex;gap:5px;">
          <input type="text" id="fmt-gfont-inp" class="field-input" placeholder="Type font (e.g. Instrument Serif)" aria-label="Google Font name">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="fmt-gfont-load">Load</button>
        </div>
        <div class="gfont-chips">
          ${["Instrument Serif", "DM Sans", "Space Grotesk", "Newsreader", "Lora", "Fraunces"].map((f) =>
            `<button type="button" class="gfont-chip" data-quick-gfont="${f}">${f}</button>`
          ).join("")}
        </div>
      </div>

      <!-- Character Formatting -->
      <div class="panel-section">
        <div class="panel-heading"><span>Character</span><button type="button" class="reset-link-btn" id="fmt-reset-char">Reset</button></div>
        <div class="field-row">
          <label class="field-label" for="fmt-family">Font family</label>
          <select id="fmt-family" class="field-select">
            <option value="">Inherit master theme</option>
            <option value="var(--c-font-display)" ${el.style.fontFamily === "var(--c-font-display)" ? "selected" : ""}>Master display font</option>
            <option value="var(--c-font-body)" ${el.style.fontFamily === "var(--c-font-body)" ? "selected" : ""}>Master body font</option>
            <option value="var(--c-font-mono)" ${el.style.fontFamily === "var(--c-font-mono)" ? "selected" : ""}>Master mono font</option>
            ${availFonts.map((f) => `<option value='"${f}", sans-serif' ${curFont.toLowerCase() === f.toLowerCase() ? "selected" : ""}>${BS.esc(f)}</option>`).join("")}
          </select>
        </div>

        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="fmt-size">Size (px)</label>
            <input type="number" id="fmt-size" class="field-input mono-nums" value="${Math.round(parseFloat(cs.fontSize) || 16)}" min="10" max="120">
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-weight">Weight</label>
            <select id="fmt-weight" class="field-select">
              <option value="300" ${curWeight === "300" ? "selected" : ""}>Light (300)</option>
              <option value="400" ${curWeight === "400" ? "selected" : ""}>Regular (400)</option>
              <option value="500" ${curWeight === "500" ? "selected" : ""}>Medium (500)</option>
              <option value="600" ${curWeight === "600" ? "selected" : ""}>Semibold (600)</option>
              <option value="700" ${curWeight === "700" ? "selected" : ""}>Heavy (700)</option>
            </select>
          </div>
        </div>

        <div class="field-row-inline" style="margin-top:6px;">
          <span class="field-label">Fluid clamp() scale</span>
          <input type="checkbox" id="fmt-fluid" ${curFluid ? "checked" : ""}>
        </div>

        <div class="field-row-inline">
          <span class="field-label">Text color</span>
          <span id="fmt-color-slot">${BS.colorPicker.makeTrigger(el.style.color || "inherit", "Pick text color")}</span>
        </div>

        <!-- Quick Character Style Icon Strip (Italic, Underline, Strike, Sup, Sub) -->
        <div class="field-row">
          <span class="field-label">Style &amp; position</span>
          <div class="segmented" style="justify-content:space-between;width:100%;">
            <button type="button" class="segmented-btn icon-seg ${el.style.fontStyle === "italic" ? "is-active" : ""}" id="fmt-italic" title="Italic" aria-label="Italic">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M6.5 3.5h5M4.5 12.5h5M9.5 3.5l-3 9" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>
            </button>
            <button type="button" class="segmented-btn icon-seg ${(el.style.textDecoration || "").includes("underline") ? "is-active" : ""}" id="fmt-under" title="Underline" aria-label="Underline">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M4.5 3v4.5a3.5 3.5 0 0 0 7 0V3M3.5 13h9" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>
            </button>
            <button type="button" class="segmented-btn icon-seg ${(el.style.textDecoration || "").includes("line-through") ? "is-active" : ""}" id="fmt-strike" title="Strikethrough" aria-label="Strikethrough">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M10.5 5.25c0-1.25-1.1-2-2.5-2s-2.5.75-2.5 2c0 .9.6 1.5 1.5 1.85M5.5 10.75c0 1.25 1.1 2 2.5 2s2.5-.75 2.5-2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
            </button>
            <button type="button" class="segmented-btn icon-seg ${el.style.verticalAlign === "super" ? "is-active" : ""}" id="fmt-sup" title="Superscript" aria-label="Superscript">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 6l4.5 6M7.5 6L3 12M10.5 4.2c.3-.5.8-.7 1.3-.7.8 0 1.3.5 1.3 1.1 0 .5-.3.9-.9 1.3l-1.7 1.1h2.7" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button type="button" class="segmented-btn icon-seg ${el.style.verticalAlign === "sub" ? "is-active" : ""}" id="fmt-sub" title="Subscript" aria-label="Subscript">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 4.5l4.5 6M7.5 4.5L3 10.5M10.5 10.2c.3-.5.8-.7 1.3-.7.8 0 1.3.5 1.3 1.1 0 .5-.3.9-.9 1.3L10.5 13h2.7" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div class="field-row">
          <label class="field-label" for="fmt-lh"><span>Line height</span><span class="mono-nums" id="fmt-lh-val">${curLh}</span></label>
          <input type="range" id="fmt-lh" class="range-input" min="0.95" max="2.2" step="0.01" value="${curLh}">
        </div>
        <div class="field-row">
          <label class="field-label" for="fmt-ls"><span>Letter spacing</span><span class="mono-nums" id="fmt-ls-val">${curLs}em</span></label>
          <input type="range" id="fmt-ls" class="range-input" min="-0.06" max="0.12" step="0.002" value="${curLs}">
        </div>
        <div class="field-row">
          <label class="field-label" for="fmt-ws"><span>Word spacing</span><span class="mono-nums" id="fmt-ws-val">${curWs}em</span></label>
          <input type="range" id="fmt-ws" class="range-input" min="-0.04" max="0.2" step="0.005" value="${curWs}">
        </div>
        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="fmt-uthick">Underline px</label>
            <input type="number" id="fmt-uthick" class="field-input mono-nums" min="1" max="4" value="${curUnderThick}">
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-uoff">Offset px</label>
            <input type="number" id="fmt-uoff" class="field-input mono-nums" min="0" max="10" value="${curUnderOff}">
          </div>
        </div>
      </div>

      <!-- Paragraph Advanced Settings -->
      <div class="panel-section">
        <div class="panel-heading"><span>Paragraph advanced</span><button type="button" class="reset-link-btn" id="fmt-reset-para">Reset</button></div>
        <div class="field-row">
          <span class="field-label">Alignment</span>
          <div class="segmented" style="justify-content:space-between;width:100%;">
            ${[
              ["left", "M2.5 4h11M2.5 7h8M2.5 10h11M2.5 13h7"],
              ["center", "M2.5 4h11M4 7h8M2.5 10h11M4.5 13h7"],
              ["right", "M2.5 4h11M5.5 7h8M2.5 10h11M6.5 13h7"],
              ["justify", "M2.5 4h11M2.5 7h11M2.5 10h11M2.5 13h11"]
            ].map(([a, d]) => `
              <button type="button" class="segmented-btn icon-seg ${curAlign === a ? "is-active" : ""}" data-p-align="${a}" title="Align ${a}" aria-label="Align ${a}">
                <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="${d}" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="field-row">
          <label class="field-label" for="fmt-measure"><span>Reading measure</span><span class="mono-nums" id="fmt-measure-val">${curMeasure}ch</span></label>
          <input type="range" id="fmt-measure" class="range-input" min="35" max="85" step="1" value="${curMeasure}">
        </div>

        <div class="field-row">
          <label class="field-label" for="fmt-indent"><span>First-line indent</span><span class="mono-nums" id="fmt-indent-val">${curIndent}em</span></label>
          <input type="range" id="fmt-indent" class="range-input" min="0" max="4" step="0.05" value="${curIndent}">
        </div>

        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="fmt-cols">Columns</label>
            <select id="fmt-cols" class="field-select">
              <option value="1" ${curCols === 1 ? "selected" : ""}>1 column</option>
              <option value="2" ${curCols === 2 ? "selected" : ""}>2 columns</option>
              <option value="3" ${curCols === 3 ? "selected" : ""}>3 columns</option>
            </select>
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-colgap">Col gap (px)</label>
            <input type="number" id="fmt-colgap" class="field-input mono-nums" value="${curColGap}" min="8" max="64" step="4">
          </div>
        </div>

        <div class="field-grid-2" style="margin-top:6px;">
          <div class="field-row">
            <label class="field-label" for="fmt-wrap">Text wrap</label>
            <select id="fmt-wrap" class="field-select">
              <option value="balance" ${curWrap === "balance" ? "selected" : ""}>Balance</option>
              <option value="pretty" ${curWrap === "pretty" ? "selected" : ""}>Pretty</option>
              <option value="wrap" ${curWrap === "wrap" ? "selected" : ""}>Standard</option>
            </select>
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-hyphens">Hyphens</label>
            <select id="fmt-hyphens" class="field-select">
              <option value="none" ${curHyphens === "none" ? "selected" : ""}>Off</option>
              <option value="auto" ${curHyphens === "auto" ? "selected" : ""}>Auto</option>
            </select>
          </div>
        </div>

        <label class="checkbox-row" style="margin-top:8px;">
          <input type="checkbox" id="fmt-dropcap" ${el.classList.contains("bs-dropcap") ? "checked" : ""}>
          <span>Editorial drop cap</span>
        </label>
      </div>

      <!-- OpenType Features -->
      <div class="panel-section">
        <div class="panel-heading"><span>OpenType &amp; figures</span></div>
        <label class="checkbox-row"><input type="checkbox" id="fmt-tabular" ${fvs.includes("tabular-nums") ? "checked" : ""}><span>Tabular figures (tabular-nums)</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-slashed" ${fvs.includes("slashed-zero") ? "checked" : ""}><span>Slashed zero (slashed-zero)</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-oldstyle" ${fvs.includes("oldstyle-nums") ? "checked" : ""}><span>Oldstyle numerals</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-liga" ${el.style.fontVariantLigatures !== "none" ? "checked" : ""}><span>Standard ligatures</span></label>
      </div>
    `;

    const apply = (fn) => { fn(); BS.canvas.syncHTMLFromDOM(true); };

    // Google Fonts loader
    function loadAndApplyGFont(fontName) {
      const clean = BS.loadGoogleFont(fontName, true);
      if (!clean) return;
      el.style.fontFamily = `"${clean}", sans-serif`;
      BS.canvas.syncHTMLFromDOM(true);
      renderFormatPanel(container);
      BS.toast(`Loaded Google Font "${clean}"`);
    }

    container.querySelector("#fmt-gfont-load").addEventListener("click", () => {
      loadAndApplyGFont(container.querySelector("#fmt-gfont-inp").value);
    });
    container.querySelector("#fmt-gfont-inp").addEventListener("keydown", (e) => {
      if (e.key === "Enter") loadAndApplyGFont(e.target.value);
    });
    container.querySelectorAll("[data-quick-gfont]").forEach((chip) => {
      chip.addEventListener("click", () => loadAndApplyGFont(chip.dataset.quickGfont));
    });

    container.querySelector("#fmt-family").addEventListener("change", (e) => apply(() => { el.style.fontFamily = e.target.value; }));
    const fluidCb = container.querySelector("#fmt-fluid");
    const sizeInp = container.querySelector("#fmt-size");
    fluidCb.addEventListener("change", () => apply(() => {
      const px = Number(sizeInp.value) || 24;
      el.style.fontSize = fluidCb.checked
        ? `clamp(${(Math.max(14, px * 0.72) / 16).toFixed(2)}rem, 3.2vw, ${(px / 16).toFixed(2)}rem)`
        : `${px}px`;
    }));
    sizeInp.addEventListener("input", () => apply(() => { fluidCb.checked = false; el.style.fontSize = `${sizeInp.value}px`; }));
    container.querySelector("#fmt-weight").addEventListener("change", (e) => apply(() => { el.style.fontWeight = e.target.value; }));

    // Custom Color Picker for text color
    container.querySelector("#fmt-color-slot .swatch-trigger")?.addEventListener("click", (e) => {
      BS.colorPicker.open(e.currentTarget, el.style.color || curColor, (col) => {
        el.style.color = col;
        BS.canvas.syncHTMLFromDOM(true);
        const slot = container.querySelector("#fmt-color-slot");
        if (slot) slot.innerHTML = BS.colorPicker.makeTrigger(col || "inherit", "Pick text color");
        renderFormatPanel(container);
      }, {
        allowClear: true,
        onSelectToken: (cssVar) => {
          el.style.color = cssVar;
          BS.canvas.syncHTMLFromDOM(true);
          renderFormatPanel(container);
        }
      });
    });

    container.querySelector("#fmt-italic").addEventListener("click", () => { apply(() => { el.style.fontStyle = el.style.fontStyle === "italic" ? "normal" : "italic"; }); renderFormatPanel(container); });
    container.querySelector("#fmt-under").addEventListener("click", () => { apply(() => { el.style.textDecoration = (el.style.textDecoration || "").includes("underline") ? "none" : "underline"; }); renderFormatPanel(container); });
    container.querySelector("#fmt-strike").addEventListener("click", () => { apply(() => { el.style.textDecoration = (el.style.textDecoration || "").includes("line-through") ? "none" : "line-through"; }); renderFormatPanel(container); });
    container.querySelector("#fmt-sup").addEventListener("click", () => {
      apply(() => {
        const active = el.style.verticalAlign === "super";
        el.style.verticalAlign = active ? "" : "super";
        el.style.fontSize = active ? "" : "0.75em";
      });
      renderFormatPanel(container);
    });
    container.querySelector("#fmt-sub").addEventListener("click", () => {
      apply(() => {
        const active = el.style.verticalAlign === "sub";
        el.style.verticalAlign = active ? "" : "sub";
        el.style.fontSize = active ? "" : "0.75em";
      });
      renderFormatPanel(container);
    });

    // Smooth sliders: live style update on input, single history commit on change
    const bindSmoothSlider = (sel, valSel, onLive) => {
      const inp = container.querySelector(sel);
      if (!inp) return;
      inp.addEventListener("input", () => {
        const display = onLive(inp.value);
        const out = container.querySelector(valSel);
        if (out) out.textContent = display;
      });
      inp.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));
    };

    bindSmoothSlider("#fmt-lh", "#fmt-lh-val", (v) => { el.style.lineHeight = v; return Number(v).toFixed(2); });
    bindSmoothSlider("#fmt-ls", "#fmt-ls-val", (v) => { el.style.letterSpacing = `${v}em`; return `${Number(v).toFixed(3)}em`; });
    bindSmoothSlider("#fmt-ws", "#fmt-ws-val", (v) => { el.style.wordSpacing = `${v}em`; return `${Number(v).toFixed(3)}em`; });
    container.querySelector("#fmt-uthick").addEventListener("input", (e) => apply(() => { el.style.textDecorationThickness = `${e.target.value}px`; }));
    container.querySelector("#fmt-uoff").addEventListener("input", (e) => apply(() => { el.style.textUnderlineOffset = `${e.target.value}px`; }));

    // Paragraph controls
    container.querySelectorAll("[data-p-align]").forEach((b) => {
      b.addEventListener("click", () => {
        apply(() => { el.style.textAlign = b.dataset.pAlign; });
        renderFormatPanel(container);
      });
    });
    bindSmoothSlider("#fmt-measure", "#fmt-measure-val", (v) => { el.style.maxWidth = `${v}ch`; return `${v}ch`; });
    bindSmoothSlider("#fmt-indent", "#fmt-indent-val", (v) => { el.style.textIndent = `${v}em`; return `${Number(v).toFixed(2)}em`; });
    container.querySelector("#fmt-cols").addEventListener("change", (e) => apply(() => { el.style.columnCount = Number(e.target.value) > 1 ? e.target.value : ""; }));
    container.querySelector("#fmt-colgap").addEventListener("input", (e) => apply(() => { el.style.columnGap = `${e.target.value}px`; }));
    container.querySelector("#fmt-wrap").addEventListener("change", (e) => apply(() => { el.style.textWrap = e.target.value; }));
    container.querySelector("#fmt-hyphens").addEventListener("change", (e) => apply(() => { el.style.hyphens = e.target.value; }));
    container.querySelector("#fmt-dropcap").addEventListener("change", (e) => apply(() => { el.classList.toggle("bs-dropcap", e.target.checked); }));

    const updateOpenType = () => apply(() => {
      const parts = [];
      if (container.querySelector("#fmt-tabular").checked) parts.push("tabular-nums");
      if (container.querySelector("#fmt-slashed").checked) parts.push("slashed-zero");
      if (container.querySelector("#fmt-oldstyle").checked) parts.push("oldstyle-nums");
      el.style.fontVariantNumeric = parts.length ? parts.join(" ") : "normal";
      el.style.fontVariantLigatures = container.querySelector("#fmt-liga").checked ? "common-ligatures" : "none";
    });
    ["#fmt-tabular", "#fmt-slashed", "#fmt-oldstyle", "#fmt-liga"].forEach((s) => container.querySelector(s).addEventListener("change", updateOpenType));

    container.querySelector("#fmt-reset-char").addEventListener("click", () => {
      apply(() => ["fontFamily", "fontSize", "fontWeight", "fontStyle", "color", "textDecoration", "verticalAlign", "lineHeight", "letterSpacing", "wordSpacing", "textDecorationThickness", "textUnderlineOffset"].forEach((p) => { el.style[p] = ""; }));
      renderFormatPanel(container);
      BS.toast("Reset character styles");
    });
    container.querySelector("#fmt-reset-para").addEventListener("click", () => {
      apply(() => {
        ["textAlign", "maxWidth", "textIndent", "columnCount", "columnGap", "textWrap", "hyphens"].forEach((p) => { el.style[p] = ""; });
        el.classList.remove("bs-dropcap");
      });
      renderFormatPanel(container);
      BS.toast("Reset paragraph styles");
    });
  }
})();
