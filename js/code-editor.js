/* ==========================================================================
   beStudio Pro: Detailed Live HTML / CSS / JS Editor & Structured DOM Inspector
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  let activeScope = "selected"; // selected | page | css | js | dom
  let softWrap = true;
  let findOpen = false;
  let syncTimer = null;
  let editingFromCode = false;

  BS.codeEditor = {
    init() {
      BS.workspace.registerPanel("code", (container) => this.mount(container));
    },

    mount(container) {
      if (!container) return;
      container.innerHTML = `
        <div class="code-editor-shell">
          <div class="code-toolbar">
            <div class="segmented" role="tablist" aria-label="Code scope">
              <button type="button" class="segmented-btn ${activeScope === "selected" ? "is-active" : ""}" data-code-scope="selected">Selected</button>
              <button type="button" class="segmented-btn ${activeScope === "page" ? "is-active" : ""}" data-code-scope="page">Page HTML</button>
              <button type="button" class="segmented-btn ${activeScope === "css" ? "is-active" : ""}" data-code-scope="css">CSS</button>
              <button type="button" class="segmented-btn ${activeScope === "js" ? "is-active" : ""}" data-code-scope="js">JS</button>
              <button type="button" class="segmented-btn ${activeScope === "dom" ? "is-active" : ""}" data-code-scope="dom">Attrs</button>
            </div>
            <div class="icon-pair">
              <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-code-act="format" title="Format / Prettify HTML">Format</button>
              <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-code-act="find" title="Find and replace">Find</button>
              <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-code-act="wrap" title="Toggle soft wrap">${softWrap ? "Wrap: on" : "Wrap: off"}</button>
            </div>
          </div>

          <div class="code-find-bar" data-code-findbar ${findOpen ? "" : "hidden"}>
            <input type="text" class="field-input" data-find-q placeholder="Find..." aria-label="Find text">
            <input type="text" class="field-input" data-find-r placeholder="Replace..." aria-label="Replace text">
            <button type="button" class="pill-btn pill-btn-sm" data-find-go>Replace all</button>
          </div>

          <div class="code-area-wrap" data-code-editor-wrap ${activeScope === "dom" ? "hidden" : ""}>
            <div class="code-gutter" data-code-gutter aria-hidden="true">1</div>
            <textarea class="code-textarea ${softWrap ? "is-wrapped" : ""}" data-code-input spellcheck="false" aria-label="Live code editor"></textarea>
          </div>

          <div data-dom-inspector-wrap ${activeScope === "dom" ? "" : "hidden"}></div>

          <div class="code-console is-ok" data-code-console>Ready. Live two-way DOM sync active (250ms guard).</div>
        </div>
      `;

      const scopeBtns = container.querySelectorAll("[data-code-scope]");
      scopeBtns.forEach((b) => {
        b.addEventListener("click", () => {
          activeScope = b.dataset.codeScope;
          this.mount(container);
          BS.playSound("click");
        });
      });

      const ta = container.querySelector("[data-code-input]");
      const gutter = container.querySelector("[data-code-gutter]");
      const consoleEl = container.querySelector("[data-code-console]");
      const domWrap = container.querySelector("[data-dom-inspector-wrap]");

      if (activeScope === "dom") {
        renderDomAttrInspector(domWrap, consoleEl);
        return;
      }

      // Populate editor value
      ta.value = getSourceForScope(activeScope);
      updateGutter(ta, gutter);

      ta.addEventListener("scroll", () => {
        if (gutter) gutter.scrollTop = ta.scrollTop;
      });

      // Tab auto-indent
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const s = ta.selectionStart;
          const end = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(end);
          ta.selectionStart = ta.selectionEnd = s + 2;
          ta.dispatchEvent(new Event("input"));
        }
      });

      // Two-way live sync with 250ms debounce + malformed HTML safety guard
      ta.addEventListener("input", () => {
        updateGutter(ta, gutter);
        clearTimeout(syncTimer);
        syncTimer = setTimeout(() => {
          applyCodeToCanvas(activeScope, ta.value, consoleEl);
        }, 250);
      });

      // Actions
      container.querySelector('[data-code-act="format"]').addEventListener("click", () => {
        if (activeScope === "selected" || activeScope === "page") {
          ta.value = prettifyHTML(ta.value);
          updateGutter(ta, gutter);
          applyCodeToCanvas(activeScope, ta.value, consoleEl);
          BS.toast("Formatted HTML");
        }
      });

      container.querySelector('[data-code-act="find"]').addEventListener("click", () => {
        findOpen = !findOpen;
        const bar = container.querySelector("[data-code-findbar]");
        if (bar) bar.hidden = !findOpen;
      });

      container.querySelector('[data-code-act="wrap"]').addEventListener("click", (e) => {
        softWrap = !softWrap;
        ta.classList.toggle("is-wrapped", softWrap);
        e.target.textContent = softWrap ? "Wrap: on" : "Wrap: off";
      });

      const replaceBtn = container.querySelector("[data-find-go]");
      if (replaceBtn) {
        replaceBtn.addEventListener("click", () => {
          const q = container.querySelector("[data-find-q]")?.value || "";
          const r = container.querySelector("[data-find-r]")?.value || "";
          if (!q) return;
          const count = ta.value.split(q).length - 1;
          ta.value = ta.value.split(q).join(r);
          updateGutter(ta, gutter);
          applyCodeToCanvas(activeScope, ta.value, consoleEl);
          BS.toast(`Replaced ${count} occurrence${count === 1 ? "" : "s"}`);
        });
      }
    },

    refreshOpenEditors() {
      if (editingFromCode) return;
      const split = document.getElementById("stage-code-pane");
      if (split && !split.hidden) this.mount(split);
      BS.workspace.refreshPanel("code");
    }
  };

  function getSelectedSection() {
    if (!BS.state.selectedSecId) return null;
    return document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`);
  }

  function getSourceForScope(scope) {
    if (scope === "selected") {
      const sec = getSelectedSection();
      if (!sec) return "<!-- Select a section on the canvas to inspect its markup -->";
      const clone = sec.cloneNode(true);
      clone.classList.remove("is-selected");
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      return prettifyHTML(clone.outerHTML);
    }
    if (scope === "page") {
      return prettifyHTML(BS.state.project.html || "");
    }
    if (scope === "css") {
      return BS.state.project.customCSS || "/* Custom page CSS rules */\n";
    }
    if (scope === "js") {
      return BS.state.project.customJS || "// Custom vanilla JavaScript (runs in Preview and Export)\n";
    }
    return "";
  }

  function applyCodeToCanvas(scope, value, consoleEl) {
    editingFromCode = true;
    try {
      if (scope === "css") {
        BS.state.project.customCSS = value;
        BS.canvas.applyTokensAndStyles();
        BS.pushHistory("code-css");
        BS.scheduleSave();
        setConsole(consoleEl, "Applied custom CSS live.", false);
        return;
      }

      if (scope === "js") {
        // Syntax check via Function constructor without executing
        try {
          new Function(value);
          BS.state.project.customJS = value;
          BS.pushHistory("code-js");
          BS.scheduleSave();
          setConsole(consoleEl, "JavaScript syntax valid. Runs safely in Preview and Export.", false);
        } catch (err) {
          setConsole(consoleEl, `JS syntax warning: ${err.message}`, true);
        }
        return;
      }

      // Malformed HTML safety check
      const guard = validateHtmlMarkup(value);
      if (!guard.ok) {
        setConsole(consoleEl, guard.message, true);
        return;
      }

      if (scope === "selected") {
        const sec = getSelectedSection();
        if (!sec) {
          setConsole(consoleEl, "Select a section first before editing Selected scope.", true);
          return;
        }
        const temp = document.createElement("div");
        temp.innerHTML = value.trim();
        const replacement = temp.firstElementChild;
        if (!replacement) {
          setConsole(consoleEl, "Waiting for valid root element...", true);
          return;
        }
        if (!replacement.dataset.secId) replacement.dataset.secId = sec.dataset.secId;
        if (!replacement.dataset.secLabel) replacement.dataset.secLabel = sec.dataset.secLabel || "Section";
        sec.replaceWith(replacement);
        BS.canvas.syncHTMLFromDOM(true);
        BS.canvas.selectSection(replacement.dataset.secId);
        setConsole(consoleEl, "Synced selected section to canvas.", false);
      } else if (scope === "page") {
        BS.state.project.html = value;
        BS.canvas.renderProject();
        BS.pushHistory("code-page");
        BS.scheduleSave();
        setConsole(consoleEl, "Synced full page HTML to canvas.", false);
      }
    } finally {
      setTimeout(() => { editingFromCode = false; }, 60);
    }
  }

  function validateHtmlMarkup(html) {
    if (!html || !html.trim()) return { ok: true };
    const openScripts = (html.match(/<script\b/gi) || []).length;
    const closeScripts = (html.match(/<\/script>/gi) || []).length;
    if (openScripts !== closeScripts) {
      return { ok: false, message: "Unclosed <script> tag detected. Sync paused safely." };
    }
    const openAngles = (html.match(/</g) || []).length;
    const closeAngles = (html.match(/>/g) || []).length;
    if (openAngles !== closeAngles) {
      return { ok: false, message: "Incomplete tag bracket (< or >). Sync paused until closed." };
    }
    return { ok: true };
  }

  function setConsole(el, msg, isErr) {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("has-error", !!isErr);
    el.classList.toggle("is-ok", !isErr);
  }

  function updateGutter(ta, gutter) {
    if (!ta || !gutter) return;
    const lines = ta.value.split("\n").length;
    let out = "";
    for (let i = 1; i <= lines; i++) out += i + "\n";
    gutter.textContent = out;
  }

  function prettifyHTML(html) {
    const tokens = html
      .replace(/>\s+</g, "><")
      .trim()
      .split(/(?=<)|(?<=>)/g)
      .filter((t) => t.trim().length > 0);
    let indent = 0;
    const voids = /^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i;
    const out = [];
    for (const tok of tokens) {
      if (tok.startsWith("</")) {
        indent = Math.max(0, indent - 1);
        out.push("  ".repeat(indent) + tok);
      } else if (tok.startsWith("<") && !tok.startsWith("<!")) {
        out.push("  ".repeat(indent) + tok);
        if (!voids.test(tok) && !tok.endsWith("/>")) indent++;
      } else {
        out.push("  ".repeat(indent) + tok.trim());
      }
    }
    return out.join("\n");
  }

  // Structured DOM & Attributes Inspector Sub-Tab
  function renderDomAttrInspector(wrap, consoleEl) {
    const el = BS.state.selectedEl;
    if (!el) {
      wrap.innerHTML = `<p class="panel-muted">Select an element on the canvas to inspect and edit its DOM attributes.</p>`;
      return;
    }
    const tag = el.tagName.toLowerCase();
    const isContainer = ["div", "section", "article", "aside", "nav", "header", "footer"].includes(tag);

    wrap.innerHTML = `
      <div class="panel-section">
        <div class="field-row">
          <label class="field-label" for="dom-id">Element ID</label>
          <input type="text" id="dom-id" class="field-input mono-nums" value="${BS.esc(el.id || "")}" placeholder="section-overview">
        </div>
        <div class="field-row">
          <label class="field-label" for="dom-class">Class tokens</label>
          <input type="text" id="dom-class" class="field-input mono-nums" value="${BS.esc(el.className.replace(/\bis-selected\b/g, "").trim())}">
        </div>
        <div class="field-row">
          <label class="field-label" for="dom-aria">aria-label</label>
          <input type="text" id="dom-aria" class="field-input" value="${BS.esc(el.getAttribute("aria-label") || "")}" placeholder="Accessible description">
        </div>
        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="dom-cursor">data-cursor</label>
            <input type="text" id="dom-cursor" class="field-input" value="${BS.esc(el.getAttribute("data-cursor") || "")}" placeholder="View">
          </div>
          <div class="field-row">
            <label class="field-label" for="dom-mag">data-magnetic</label>
            <input type="text" id="dom-mag" class="field-input mono-nums" value="${BS.esc(el.getAttribute("data-magnetic") || "")}" placeholder="0.2">
          </div>
        </div>
        ${isContainer ? `
          <div class="field-row">
            <label class="field-label" for="dom-tag">Semantic tag</label>
            <select id="dom-tag" class="field-select">
              ${["section", "div", "article", "aside", "nav", "header", "footer"].map((t) =>
                `<option value="${t}" ${t === tag ? "selected" : ""}>&lt;${t}&gt;</option>`
              ).join("")}
            </select>
          </div>
        ` : ""}
      </div>
    `;

    const bindAttr = (sel, fn) => {
      const inp = wrap.querySelector(sel);
      if (!inp) return;
      inp.addEventListener("change", () => {
        fn(inp.value.trim());
        BS.canvas.syncHTMLFromDOM(true);
        setConsole(consoleEl, "Updated DOM attribute.", false);
      });
    };

    bindAttr("#dom-id", (v) => { if (v) el.id = v; else el.removeAttribute("id"); });
    bindAttr("#dom-class", (v) => {
      const keepSel = el.classList.contains("is-selected");
      el.className = v + (keepSel ? " is-selected" : "");
    });
    bindAttr("#dom-aria", (v) => { if (v) el.setAttribute("aria-label", v); else el.removeAttribute("aria-label"); });
    bindAttr("#dom-cursor", (v) => { if (v) el.setAttribute("data-cursor", v); else el.removeAttribute("data-cursor"); });
    bindAttr("#dom-mag", (v) => { if (v) el.setAttribute("data-magnetic", v); else el.removeAttribute("data-magnetic"); });

    const tagSel = wrap.querySelector("#dom-tag");
    if (tagSel) {
      tagSel.addEventListener("change", () => {
        const nextTag = tagSel.value;
        const replacement = document.createElement(nextTag);
        Array.from(el.attributes).forEach((a) => replacement.setAttribute(a.name, a.value));
        replacement.innerHTML = el.innerHTML;
        el.replaceWith(replacement);
        BS.canvas.syncHTMLFromDOM(true);
        BS.canvas.selectSection(BS.state.selectedSecId, replacement);
        BS.toast(`Converted element to <${nextTag}>`);
      });
    }
  }
})();
