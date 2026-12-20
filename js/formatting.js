/* ==========================================================================
   beStudio Pro: Floating Selection Formatting Bar & Advanced Typography Engine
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

      // Show floating selection toolbar when text is selected inside canvas
      document.addEventListener("selectionchange", () => {
        if (BS.state.mode === "preview") { bar.hidden = true; return; }
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
          if (linkPop?.hidden) bar.hidden = true;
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

      // Prevent losing selection when clicking toolbar buttons
      bar.addEventListener("mousedown", (e) => {
        if (e.target.tagName !== "INPUT" && e.target.tagName !== "SELECT") {
          e.preventDefault();
        }
      });

      // Block type conversion
      if (blockSelect) {
        blockSelect.addEventListener("change", () => {
          restoreSelection();
          document.execCommand("formatBlock", false, blockSelect.value);
          BS.canvas.syncHTMLFromDOM(true);
          BS.playSound("click");
        });
      }

      // Format buttons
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

      if (btnLinkApply) {
        btnLinkApply.addEventListener("click", () => {
          const url = (linkUrl?.value || "").trim();
          restoreSelection();
          if (url) {
            document.execCommand("createLink", false, url);
            const anchor = getClosestAnchor();
            if (anchor) {
              if (linkNewTab?.checked) {
                anchor.setAttribute("target", "_blank");
                anchor.setAttribute("rel", "noopener noreferrer");
              } else {
                anchor.removeAttribute("target");
                anchor.removeAttribute("rel");
              }
            }
          }
          if (linkPop) linkPop.hidden = true;
          BS.canvas.syncHTMLFromDOM(true);
          BS.playSound("snap");
        });
      }

      if (btnLinkRemove) {
        btnLinkRemove.addEventListener("click", () => {
          restoreSelection();
          document.execCommand("unlink", false, null);
          if (linkPop) linkPop.hidden = true;
          BS.canvas.syncHTMLFromDOM(true);
        });
      }

      document.addEventListener("pointerdown", (e) => {
        if (!bar.contains(e.target) && !root.contains(e.target)) {
          bar.hidden = true;
          if (linkPop) linkPop.hidden = true;
        }
      });

      // Register Format Panel
      BS.workspace.registerPanel("format", renderFormatPanel);
    }
  };

  function positionBar(bar, rect) {
    bar.hidden = false;
    const bw = bar.offsetWidth || 440;
    const bh = bar.offsetHeight || 36;
    const left = Math.max(12, Math.min(window.innerWidth - bw - 12, rect.left + rect.width / 2 - bw / 2));
    const top = rect.top - bh - 10 > 54 ? rect.top - bh - 10 : rect.bottom + 10;
    bar.style.left = `${Math.round(left)}px`;
    bar.style.top = `${Math.round(top)}px`;
  }

  function syncBarState(el, select) {
    if (!select) return;
    const blk = el.closest("h1,h2,h3,p,blockquote,pre");
    if (blk) {
      const tag = blk.tagName;
      if (Array.from(select.options).some((o) => o.value === tag)) {
        select.value = tag;
      }
    }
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
    try {
      range.surroundContents(wrapper);
    } catch (_) {
      wrapper.appendChild(range.extractContents());
      range.insertNode(wrapper);
    }
  }

  function getClosestAnchor() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const node = sel.anchorNode;
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    return el ? el.closest("a") : null;
  }

  // Dedicated Format & Micro-Typography Panel
  function renderFormatPanel(container) {
    const el = BS.state.selectedEl;
    if (!el) {
      container.innerHTML = `<p class="panel-muted">Select any heading, paragraph, or text element on the canvas to configure typography.</p>`;
      return;
    }

    const cs = window.getComputedStyle(el);
    const curLh = parseFloat(el.style.lineHeight) || Number((parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1.45).toFixed(2));
    const curLs = parseFloat(el.style.letterSpacing) || 0;
    const curWs = parseFloat(el.style.wordSpacing) || 0;
    const curMeasure = el.style.maxWidth?.endsWith("ch") ? parseInt(el.style.maxWidth, 10) : 65;
    const curFluid = (el.style.fontSize || "").includes("clamp");
    const curWeight = el.style.fontWeight || "400";
    const curWrap = el.style.textWrap || "pretty";
    const curUnderThick = parseInt(el.style.textDecorationThickness, 10) || 1;
    const curUnderOff = parseInt(el.style.textUnderlineOffset, 10) || 3;
    const fvs = el.style.fontVariantNumeric || "";

    container.innerHTML = `
      <div class="panel-section">
        <div class="panel-heading"><span>Target</span><span class="layer-tag">&lt;${el.tagName.toLowerCase()}&gt;</span></div>
        <div class="field-row-inline">
          <span class="field-label">Fluid clamp() scale</span>
          <input type="checkbox" id="fmt-fluid" ${curFluid ? "checked" : ""}>
        </div>
        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="fmt-size">Font size (px)</label>
            <input type="number" id="fmt-size" class="field-input mono-nums" value="${Math.round(parseFloat(cs.fontSize) || 16)}" min="11" max="96">
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-weight">Weight</label>
            <select id="fmt-weight" class="field-select">
              <option value="400" ${curWeight === "400" ? "selected" : ""}>Regular (400)</option>
              <option value="500" ${curWeight === "500" ? "selected" : ""}>Medium (500)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Micro-typography</span></div>
        <div class="field-row">
          <label class="field-label" for="fmt-lh"><span>Line height</span><span class="mono-nums" id="fmt-lh-val">${curLh}</span></label>
          <input type="range" id="fmt-lh" class="range-input" min="1.05" max="1.9" step="0.05" value="${curLh}">
        </div>
        <div class="field-row">
          <label class="field-label" for="fmt-ls"><span>Letter spacing (em)</span><span class="mono-nums" id="fmt-ls-val">${curLs}em</span></label>
          <input type="range" id="fmt-ls" class="range-input" min="-0.04" max="0.04" step="0.005" value="${curLs}">
        </div>
        <div class="field-row">
          <label class="field-label" for="fmt-ws"><span>Word spacing (em)</span><span class="mono-nums" id="fmt-ws-val">${curWs}em</span></label>
          <input type="range" id="fmt-ws" class="range-input" min="-0.04" max="0.16" step="0.01" value="${curWs}">
        </div>
        <div class="field-row">
          <label class="field-label" for="fmt-wrap">Text wrap</label>
          <select id="fmt-wrap" class="field-select">
            <option value="balance" ${curWrap === "balance" ? "selected" : ""}>Balance (headings)</option>
            <option value="pretty" ${curWrap === "pretty" ? "selected" : ""}>Pretty (paragraphs)</option>
            <option value="wrap" ${curWrap === "wrap" ? "selected" : ""}>Standard wrap</option>
          </select>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Reading measure</span></div>
        <div class="field-row">
          <label class="field-label" for="fmt-measure"><span>Max width (ch)</span><span class="mono-nums" id="fmt-measure-val">${curMeasure}ch</span></label>
          <input type="range" id="fmt-measure" class="range-input" min="45" max="75" step="1" value="${curMeasure}">
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>OpenType &amp; numerals</span></div>
        <label class="checkbox-row"><input type="checkbox" id="fmt-tabular" ${fvs.includes("tabular-nums") ? "checked" : ""}><span>Tabular figures (tabular-nums)</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-slashed" ${fvs.includes("slashed-zero") ? "checked" : ""}><span>Slashed zero (slashed-zero)</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-oldstyle" ${fvs.includes("oldstyle-nums") ? "checked" : ""}><span>Oldstyle numerals</span></label>
        <label class="checkbox-row" style="margin-top:6px;"><input type="checkbox" id="fmt-liga" ${el.style.fontVariantLigatures !== "none" ? "checked" : ""}><span>Standard ligatures</span></label>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Text decoration</span></div>
        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="fmt-uthick">Thickness (px)</label>
            <input type="number" id="fmt-uthick" class="field-input mono-nums" min="1" max="3" value="${curUnderThick}">
          </div>
          <div class="field-row">
            <label class="field-label" for="fmt-uoff">Offset (px)</label>
            <input type="number" id="fmt-uoff" class="field-input mono-nums" min="0" max="10" value="${curUnderOff}">
          </div>
        </div>
      </div>
    `;

    const apply = (fn) => {
      fn();
      BS.canvas.syncHTMLFromDOM(true);
    };

    const fluidCb = container.querySelector("#fmt-fluid");
    const sizeInp = container.querySelector("#fmt-size");
    fluidCb.addEventListener("change", () => apply(() => {
      const px = Number(sizeInp.value) || 24;
      if (fluidCb.checked) {
        const minRem = (Math.max(14, px * 0.72) / 16).toFixed(2);
        const maxRem = (px / 16).toFixed(2);
        el.style.fontSize = `clamp(${minRem}rem, 3.2vw, ${maxRem}rem)`;
      } else {
        el.style.fontSize = `${px}px`;
      }
    }));

    sizeInp.addEventListener("input", () => apply(() => {
      fluidCb.checked = false;
      el.style.fontSize = `${sizeInp.value}px`;
    }));

    container.querySelector("#fmt-weight").addEventListener("change", (e) => apply(() => {
      el.style.fontWeight = e.target.value;
    }));

    container.querySelector("#fmt-lh").addEventListener("input", (e) => apply(() => {
      el.style.lineHeight = e.target.value;
      container.querySelector("#fmt-lh-val").textContent = e.target.value;
    }));

    container.querySelector("#fmt-ls").addEventListener("input", (e) => apply(() => {
      el.style.letterSpacing = `${e.target.value}em`;
      container.querySelector("#fmt-ls-val").textContent = `${e.target.value}em`;
    }));

    container.querySelector("#fmt-ws").addEventListener("input", (e) => apply(() => {
      el.style.wordSpacing = `${e.target.value}em`;
      container.querySelector("#fmt-ws-val").textContent = `${e.target.value}em`;
    }));

    container.querySelector("#fmt-wrap").addEventListener("change", (e) => apply(() => {
      el.style.textWrap = e.target.value;
    }));

    container.querySelector("#fmt-measure").addEventListener("input", (e) => apply(() => {
      el.style.maxWidth = `${e.target.value}ch`;
      container.querySelector("#fmt-measure-val").textContent = `${e.target.value}ch`;
    }));

    const updateOpenType = () => apply(() => {
      const parts = [];
      if (container.querySelector("#fmt-tabular").checked) parts.push("tabular-nums");
      if (container.querySelector("#fmt-slashed").checked) parts.push("slashed-zero");
      if (container.querySelector("#fmt-oldstyle").checked) parts.push("oldstyle-nums");
      el.style.fontVariantNumeric = parts.length ? parts.join(" ") : "normal";
      el.style.fontVariantLigatures = container.querySelector("#fmt-liga").checked ? "common-ligatures" : "none";
    });
    ["#fmt-tabular", "#fmt-slashed", "#fmt-oldstyle", "#fmt-liga"].forEach((s) => {
      container.querySelector(s).addEventListener("change", updateOpenType);
    });

    container.querySelector("#fmt-uthick").addEventListener("input", (e) => apply(() => {
      el.style.textDecorationThickness = `${e.target.value}px`;
    }));
    container.querySelector("#fmt-uoff").addEventListener("input", (e) => apply(() => {
      el.style.textUnderlineOffset = `${e.target.value}px`;
    }));
  }
})();
