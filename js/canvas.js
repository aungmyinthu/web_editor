/* ==========================================================================
   beStudio Pro: Live Fluid Canvas, Drag-Drop, Interactive Runtime & Cursor
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  let rootEl = null;
  let frameEl = null;
  let selBarEl = null;
  let dropIndEl = null;
  let inputDebounce = null;

  BS.canvas = {
    init() {
      rootEl = document.getElementById("canvas-root");
      frameEl = document.getElementById("canvas-frame");
      selBarEl = document.getElementById("canvas-selection-bar");
      dropIndEl = document.getElementById("canvas-drop-indicator");

      bindSelectionAndEditing();
      bindSectionActionBar();
      bindDragAndDrop();
      bindUniversalFileDrop();
      bindInteractiveRuntime();
      initCustomCursorEngine();
    },

    renderProject() {
      if (!rootEl || !frameEl) return;
      const p = BS.state.project;
      frameEl.dataset.canvasTheme = p.canvasTheme || "dark";
      frameEl.dataset.look = p.look || "monochrome-dark";
      rootEl.innerHTML = p.html || "";
      ensureSectionIds();
      this.applyTokensAndStyles();
      this.applyCursorConfig();
      this.selectSection(BS.state.selectedSecId);
      BS.emit("canvas:rendered");
    },

    applyTokensAndStyles() {
      const p = BS.state.project;
      const tokenStyle = document.getElementById("canvas-custom-tokens");
      const cssStyle = document.getElementById("canvas-custom-css");
      const pair = BS.FONT_PAIRINGS.find((f) => f.id === p.fontPairing) || BS.FONT_PAIRINGS[0];

      const vars = Object.entries(p.tokens || {})
        .map(([k, v]) => `  ${k}: ${v};`)
        .join("\n");

      const fontFaces = (BS.state.assets || [])
        .filter((a) => a.kind === "font")
        .map((a) => `@font-face { font-family: "${a.fontFamily}"; src: url("${a.dataUrl}"); font-display: swap; }`)
        .join("\n");

      if (tokenStyle) {
        tokenStyle.textContent = `${fontFaces}\n.canvas-frame {\n${vars}\n  --c-font-display: ${pair.display};\n  --c-font-body: ${pair.body};\n}`;
      }
      if (cssStyle) {
        cssStyle.textContent = p.customCSS || "";
      }
    },

    setViewport(width) {
      const w = Math.max(320, Math.min(1920, Number(width) || 1280));
      BS.state.viewport = w;
      if (frameEl) {
        frameEl.style.width = `${w}px`;
        frameEl.dataset.vpTier = w <= 560 ? "mobile" : w <= 900 ? "tablet" : "desktop";
      }
      const dims = document.getElementById("canvas-dims");
      if (dims) dims.textContent = `${w}px`;
      const inp = document.getElementById("vp-width-input");
      if (inp && Number(inp.value) !== w) inp.value = String(w);
      positionSelectionBar();
    },

    syncHTMLFromDOM(pushHist = true) {
      if (!rootEl) return;
      // Clean temporary editor selection classes before saving snapshot
      const clone = rootEl.cloneNode(true);
      clone.querySelectorAll(".is-selected").forEach((n) => n.classList.remove("is-selected"));
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      BS.state.project.html = clone.innerHTML.trim();
      if (pushHist) BS.pushHistory("canvas-edit");
      BS.scheduleSave();
      BS.emit("canvas:mutated");
    },

    insertBlock(blockId, insertIndex = -1) {
      const block = BS.findBlockById(blockId);
      if (!block || !rootEl) return null;
      const html = block.create();
      return this.insertRawHTML(html, insertIndex);
    },

    insertRawHTML(htmlString, insertIndex = -1) {
      if (!rootEl) return null;
      const temp = document.createElement("div");
      temp.innerHTML = htmlString.trim();
      let node = temp.firstElementChild;
      if (!node) return null;
      if (!node.dataset.secId) {
        const wrap = document.createElement("section");
        wrap.className = "bs-section";
        wrap.dataset.secId = BS.uid("sec");
        wrap.dataset.secType = "custom";
        wrap.dataset.secLabel = "Custom block";
        wrap.innerHTML = `<div class="bs-inner">${htmlString}</div>`;
        node = wrap;
      }
      const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
      if (insertIndex >= 0 && insertIndex < sections.length) {
        rootEl.insertBefore(node, sections[insertIndex]);
      } else {
        rootEl.appendChild(node);
      }
      this.syncHTMLFromDOM(true);
      this.selectSection(node.dataset.secId);
      node.scrollIntoView({ behavior: "smooth", block: "center" });
      BS.playSound("snap");
      BS.toast(`Added ${node.dataset.secLabel || "section"}`);
      return node;
    },

    selectSection(secId, specificEl = null) {
      if (!rootEl) return;
      rootEl.querySelectorAll(":scope > [data-sec-id].is-selected").forEach((s) => s.classList.remove("is-selected"));
      rootEl.querySelectorAll("[data-el-selected]").forEach((el) => el.removeAttribute("data-el-selected"));

      const sec = secId ? rootEl.querySelector(`:scope > [data-sec-id="${CSS.escape(secId)}"]`) : null;
      BS.state.selectedSecId = sec ? sec.dataset.secId : null;
      BS.state.selectedEl = specificEl && sec && sec.contains(specificEl) ? specificEl : sec;

      if (sec) {
        sec.classList.add("is-selected");
        if (specificEl && specificEl !== sec) {
          specificEl.setAttribute("data-el-selected", "true");
        }
      }

      const crumb = document.getElementById("canvas-breadcrumb");
      if (crumb) {
        if (!sec) {
          crumb.textContent = "Page";
        } else if (BS.state.selectedEl && BS.state.selectedEl !== sec) {
          crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"} / <${BS.state.selectedEl.tagName.toLowerCase()}>`;
        } else {
          crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"}`;
        }
      }

      positionSelectionBar();
      BS.emit("selection:change", { secId: BS.state.selectedSecId, el: BS.state.selectedEl });
    },

    moveSection(secId, delta) {
      const sec = getSection(secId);
      if (!sec || !rootEl) return;
      if (delta < 0 && sec.previousElementSibling) {
        rootEl.insertBefore(sec, sec.previousElementSibling);
      } else if (delta > 0 && sec.nextElementSibling) {
        rootEl.insertBefore(sec.nextElementSibling, sec);
      } else {
        return;
      }
      this.syncHTMLFromDOM(true);
      positionSelectionBar();
      BS.playSound("click");
    },

    duplicateSection(secId) {
      const sec = getSection(secId);
      if (!sec || !rootEl) return;
      const clone = sec.cloneNode(true);
      clone.classList.remove("is-selected");
      clone.dataset.secId = BS.uid("sec");
      clone.dataset.secLabel = `${sec.dataset.secLabel || "Section"} copy`;
      sec.after(clone);
      this.syncHTMLFromDOM(true);
      this.selectSection(clone.dataset.secId);
      BS.playSound("snap");
      BS.toast("Duplicated section");
    },

    deleteSection(secId) {
      const sec = getSection(secId);
      if (!sec) return;
      const next = sec.nextElementSibling || sec.previousElementSibling;
      sec.remove();
      this.syncHTMLFromDOM(true);
      this.selectSection(next?.dataset?.secId || null);
      BS.playSound("pop");
      BS.toast("Deleted section");
    },

    applyCursorConfig() {
      if (!frameEl) return;
      const cfg = BS.state.project.cursor || { mode: "none", lerp: 0.18 };
      const enabled = cfg.mode && cfg.mode !== "none";
      frameEl.classList.toggle("has-custom-cursor", enabled);
      frameEl.classList.toggle("cursor-invert", cfg.mode === "invert");
      if (rootEl) rootEl.dataset.cursorMode = cfg.mode || "none";
    }
  };

  function getSection(secId) {
    if (!rootEl || !secId) return null;
    return rootEl.querySelector(`:scope > [data-sec-id="${CSS.escape(secId)}"]`);
  }

  function ensureSectionIds() {
    if (!rootEl) return;
    Array.from(rootEl.children).forEach((child, idx) => {
      if (!child.dataset.secId) child.dataset.secId = BS.uid("sec");
      if (!child.dataset.secLabel) child.dataset.secLabel = `Section ${idx + 1}`;
    });
  }

  function positionSelectionBar() {
    if (!selBarEl || !rootEl) return;
    if (BS.state.mode === "preview" || !BS.state.selectedSecId) {
      selBarEl.hidden = true;
      return;
    }
    const sec = getSection(BS.state.selectedSecId);
    if (!sec) {
      selBarEl.hidden = true;
      return;
    }
    const lbl = document.getElementById("sec-action-label");
    if (lbl) lbl.textContent = sec.dataset.secLabel || "Section";
    selBarEl.style.top = `${Math.max(8, sec.offsetTop + 8)}px`;
    selBarEl.hidden = false;
  }

  function bindSelectionAndEditing() {
    if (!rootEl) return;

    rootEl.addEventListener("click", (e) => {
      if (BS.state.mode === "preview") return;
      const target = e.target;
      // Prevent navigating away inside canvas during Edit mode
      if (target.closest("a")) e.preventDefault();
      const sec = target.closest("#canvas-root > [data-sec-id]");
      if (!sec) {
        BS.canvas.selectSection(null);
        return;
      }
      BS.canvas.selectSection(sec.dataset.secId, target);
    });

    // Inline text mutations
    rootEl.addEventListener("input", () => {
      if (BS.state.mode === "preview") return;
      clearTimeout(inputDebounce);
      inputDebounce = setTimeout(() => {
        BS.canvas.syncHTMLFromDOM(true);
      }, 300);
    });

    // Clean pasted formatting to preserve semantic markup
    rootEl.addEventListener("paste", (e) => {
      if (BS.state.mode === "preview") return;
      if (!e.target.closest("[contenteditable]")) return;
      e.preventDefault();
      const plain = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, plain);
    });
  }

  function bindSectionActionBar() {
    if (!selBarEl) return;
    selBarEl.querySelectorAll("[data-sec-act]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = BS.state.selectedSecId;
        if (!id) return;
        const act = btn.dataset.secAct;
        if (act === "up") BS.canvas.moveSection(id, -1);
        if (act === "down") BS.canvas.moveSection(id, 1);
        if (act === "duplicate") BS.canvas.duplicateSection(id);
        if (act === "delete") BS.canvas.deleteSection(id);
        if (act === "code") BS.workspace.openPanel("code");
      });
    });
  }

  // Drag-from-Tools & Reorder Sections with Live Insertion Line
  function bindDragAndDrop() {
    if (!rootEl || !dropIndEl) return;
    let currentInsertIdx = -1;

    rootEl.addEventListener("dragover", (e) => {
      const types = Array.from(e.dataTransfer.types || []);
      if (!types.includes("application/x-bestudio-block") && !types.includes("application/x-bestudio-layer")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = types.includes("application/x-bestudio-block") ? "copy" : "move";

      const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
      const rootRect = rootEl.getBoundingClientRect();
      currentInsertIdx = sections.length;
      let yPos = rootEl.offsetHeight - 4;

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (e.clientY < mid) {
          currentInsertIdx = i;
          yPos = rect.top - rootRect.top;
          break;
        }
      }
      dropIndEl.style.top = `${Math.max(2, yPos)}px`;
      dropIndEl.hidden = false;
    });

    rootEl.addEventListener("dragleave", (e) => {
      if (!rootEl.contains(e.relatedTarget)) dropIndEl.hidden = true;
    });

    rootEl.addEventListener("drop", (e) => {
      const blockId = e.dataTransfer.getData("application/x-bestudio-block");
      const layerSecId = e.dataTransfer.getData("application/x-bestudio-layer");
      dropIndEl.hidden = true;
      if (blockId) {
        e.preventDefault();
        BS.canvas.insertBlock(blockId, currentInsertIdx);
      } else if (layerSecId) {
        e.preventDefault();
        const moving = getSection(layerSecId);
        const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
        if (!moving) return;
        const target = sections[currentInsertIdx];
        if (target && target !== moving) rootEl.insertBefore(moving, target);
        else if (!target) rootEl.appendChild(moving);
        BS.canvas.syncHTMLFromDOM(true);
        positionSelectionBar();
        BS.playSound("snap");
      }
    });
  }

  // Universal Drag-and-Drop File Ingestion
  function bindUniversalFileDrop() {
    const pane = document.getElementById("stage-canvas-pane");
    const overlay = document.getElementById("file-drop-overlay");
    if (!pane || !overlay) return;

    let dragDepth = 0;
    pane.addEventListener("dragenter", (e) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        dragDepth++;
        overlay.hidden = false;
      }
    });
    pane.addEventListener("dragover", (e) => {
      if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
    });
    pane.addEventListener("dragleave", () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) overlay.hidden = true;
    });
    pane.addEventListener("drop", async (e) => {
      dragDepth = 0;
      overlay.hidden = true;
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length === 0) return;
      e.preventDefault();
      for (const file of files) {
        await BS.ingestDroppedFile(file, true);
      }
    });
  }

  BS.ingestDroppedFile = async function (file, insertToCanvas = false) {
    const name = file.name;
    const ext = name.split(".").pop().toLowerCase();

    if (["html", "htm"].includes(ext)) {
      const text = await file.text();
      openHtmlDropChoice(name, text);
      return;
    }

    if (ext === "md") {
      const md = await file.text();
      const compiled = compileSimpleMarkdown(md);
      const html = `<article class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="markdown" data-sec-label="${BS.esc(name)}">
        <div class="bs-inner bs-essay">${compiled}</div>
      </article>`;
      BS.canvas.insertRawHTML(html);
      BS.toast(`Compiled ${name} into editorial section`);
      return;
    }

    const dataUrl = await readAsDataUrl(file);
    let kind = "file";
    if (["png", "jpg", "jpeg", "webp", "avif", "gif", "svg"].includes(ext)) kind = "image";
    else if (["woff2", "ttf", "otf", "woff"].includes(ext)) kind = "font";
    else if (["mp4", "webm"].includes(ext)) kind = "video";
    else if (["mp3", "wav", "ogg"].includes(ext)) kind = "audio";

    const asset = {
      id: BS.uid("asset"),
      name,
      ext,
      kind,
      size: file.size,
      dataUrl,
      fontFamily: kind === "font" ? name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "") : undefined,
      addedAt: Date.now()
    };

    BS.state.assets.unshift(asset);
    await BS.vfs.put("assets", asset);
    BS.emit("assets:change", BS.state.assets);

    if (kind === "font") {
      BS.FONT_PAIRINGS.push({
        id: `custom-${asset.id}`,
        label: `Custom: ${asset.fontFamily}`,
        display: `"${asset.fontFamily}", var(--font-display)`,
        body: `"${asset.fontFamily}", var(--font-ui)`
      });
      BS.canvas.applyTokensAndStyles();
      BS.toast(`Registered font "${asset.fontFamily}"`);
      return;
    }

    if (insertToCanvas) {
      BS.insertAssetToCanvas(asset);
    } else {
      BS.toast(`Added ${name} to Assets`);
    }
  };

  BS.insertAssetToCanvas = function (asset) {
    if (asset.kind === "image") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="figure" data-sec-label="${BS.esc(asset.name)}">
        <div class="bs-inner w-900">
          <figure style="margin:0;">
            <div class="bs-media-box"><img src="${asset.dataUrl}" alt="${BS.esc(asset.name.replace(/\.[^.]+$/, ""))}"></div>
            <figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">${BS.esc(asset.name)}</figcaption>
          </figure>
        </div>
      </section>`);
    } else if (asset.kind === "video") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="video" data-sec-label="${BS.esc(asset.name)}">
        <div class="bs-inner w-900"><video controls playsinline style="width:100%;border-radius:var(--c-radius);" src="${asset.dataUrl}"></video></div>
      </section>`);
    } else if (asset.kind === "audio") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="audio" data-sec-label="${BS.esc(asset.name)}">
        <div class="bs-inner w-680"><div class="bs-card"><p style="margin-bottom:10px;" contenteditable="true">${BS.esc(asset.name)}</p><audio controls style="width:100%;" src="${asset.dataUrl}"></audio></div></div>
      </section>`);
    }
  };

  function readAsDataUrl(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  function compileSimpleMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inList = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        if (inList) { out.push("</ul>"); inList = false; }
        continue;
      }
      if (line.startsWith("### ")) out.push(`<h3 contenteditable="true">${BS.esc(line.slice(4))}</h3>`);
      else if (line.startsWith("## ")) out.push(`<h2 contenteditable="true">${BS.esc(line.slice(3))}</h2>`);
      else if (line.startsWith("# ")) out.push(`<h1 contenteditable="true">${BS.esc(line.slice(2))}</h1>`);
      else if (line.startsWith("> ")) out.push(`<blockquote class="bs-quote-block"><p contenteditable="true">${BS.esc(line.slice(2))}</p></blockquote>`);
      else if (line.startsWith("- ") || line.startsWith("* ")) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push(`<li contenteditable="true">${BS.esc(line.slice(2))}</li>`);
      } else {
        if (inList) { out.push("</ul>"); inList = false; }
        const inline = BS.esc(line).replace(/`([^`]+)`/g, "<code>$1</code>");
        out.push(`<p contenteditable="true">${inline}</p>`);
      }
    }
    if (inList) out.push("</ul>");
    return out.join("\n");
  }

  function openHtmlDropChoice(name, htmlText) {
    const modal = document.getElementById("html-drop-modal");
    const fnEl = document.getElementById("html-drop-filename");
    const btnComp = document.getElementById("btn-html-as-component");
    const btnExt = document.getElementById("btn-html-as-extension");
    if (!modal || !btnComp || !btnExt) return;
    if (fnEl) fnEl.textContent = `File: ${name}`;
    modal.hidden = false;

    const cleanup = () => { modal.hidden = true; };
    btnComp.onclick = () => {
      cleanup();
      BS.canvas.insertRawHTML(htmlText);
    };
    btnExt.onclick = async () => {
      cleanup();
      if (BS.installExtensionHTML) await BS.installExtensionHTML(name.replace(/\.html?$/i, ""), htmlText);
      BS.workspace.openPanel("extensions");
    };
  }

  // Interactive Runtime inside Canvas (Pricing toggle, Tabs, Compare, Sortable Table, Copy, Form, Magnetic)
  function bindInteractiveRuntime() {
    if (!rootEl) return;

    rootEl.addEventListener("click", (e) => {
      // Billing toggle
      const billBtn = e.target.closest("[data-billing]");
      if (billBtn) {
        const container = billBtn.closest('[data-interactive="pricing"]');
        if (!container) return;
        const interval = billBtn.dataset.billing;
        container.querySelectorAll("[data-billing]").forEach((b) => b.classList.toggle("is-active", b === billBtn));
        container.querySelectorAll("[data-price-monthly]").forEach((el) => {
          el.textContent = interval === "yearly" ? el.dataset.priceYearly : el.dataset.priceMonthly;
        });
        BS.playSound("click");
        return;
      }

      // Tabs
      const tabBtn = e.target.closest("[data-tab-target]");
      if (tabBtn) {
        const container = tabBtn.closest('[data-interactive="tabs"]');
        if (!container) return;
        const target = tabBtn.dataset.tabTarget;
        container.querySelectorAll("[data-tab-target]").forEach((b) => {
          const active = b === tabBtn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        container.querySelectorAll("[data-tab-panel]").forEach((p) => {
          p.hidden = p.dataset.tabPanel !== target;
        });
        BS.playSound("click");
        return;
      }

      // Copy code
      const copyBtn = e.target.closest("[data-copy-trigger]");
      if (copyBtn) {
        const card = copyBtn.closest('[data-interactive="copy-code"]');
        const code = card?.querySelector("code")?.textContent || "";
        navigator.clipboard?.writeText(code);
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = "Copy code"; }, 1400);
        BS.playSound("click");
        return;
      }

      // Sortable table
      const th = e.target.closest("th[data-sort-col]");
      if (th) {
        const table = th.closest("table");
        const tbody = table?.querySelector("tbody");
        if (!tbody) return;
        const idx = Number(th.dataset.sortCol);
        const asc = th.dataset.sortDir !== "asc";
        th.dataset.sortDir = asc ? "asc" : "desc";
        const rows = Array.from(tbody.querySelectorAll("tr"));
        rows.sort((a, b) => {
          const av = a.children[idx]?.textContent.trim() || "";
          const bv = b.children[idx]?.textContent.trim() || "";
          const an = parseFloat(av);
          const bn = parseFloat(bv);
          if (!isNaN(an) && !isNaN(bn)) return asc ? an - bn : bn - an;
          return asc ? av.localeCompare(bv) : bv.localeCompare(av);
        });
        rows.forEach((r) => tbody.appendChild(r));
        BS.playSound("click");
      }
    });

    // Before/After Compare Range
    rootEl.addEventListener("input", (e) => {
      if (e.target.classList.contains("bs-compare-range")) {
        const box = e.target.closest(".bs-compare");
        if (box) box.style.setProperty("--compare-pos", `${e.target.value}%`);
      }
    });

    // Contact form in-place confirmation
    rootEl.addEventListener("submit", (e) => {
      const form = e.target.closest('[data-interactive="form"]');
      if (!form) return;
      e.preventDefault();
      const status = form.querySelector(".bs-form-status");
      if (status) status.hidden = false;
      BS.playSound("save");
    });

    // Magnetic Pull
    rootEl.addEventListener("pointermove", (e) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mag = e.target.closest("[data-magnetic]");
      if (!mag) return;
      const strength = Math.min(0.35, Math.max(0.05, parseFloat(mag.dataset.magnetic) || 0.2));
      const rect = mag.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      mag.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });

    rootEl.addEventListener("pointerout", (e) => {
      const mag = e.target.closest("[data-magnetic]");
      if (mag) mag.style.transform = "";
    });
  }

  // Page-Scoped Custom Cursor Engine (RAF + translate3d + hover/reduced-motion guardrails)
  function initCustomCursorEngine() {
    const dot = document.getElementById("cc-dot");
    const ring = document.getElementById("cc-ring");
    const label = document.getElementById("cc-label");
    if (!frameEl || !dot || !ring) return;

    let tx = 0, ty = 0, rx = 0, ry = 0, visible = false, rafId = null;

    function tick() {
      const lerp = BS.state.project.cursor?.lerp || 0.18;
      rx += (tx - rx) * lerp;
      ry += (ty - ry) * lerp;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      if (visible) rafId = requestAnimationFrame(tick);
      else rafId = null;
    }

    frameEl.addEventListener("pointermove", (e) => {
      const mode = BS.state.project.cursor?.mode;
      if (!mode || mode === "none") return;
      const rect = frameEl.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
      if (!visible) {
        visible = true;
        rx = tx;
        ry = ty;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
        if (!rafId) rafId = requestAnimationFrame(tick);
      }
      const cursorTarget = e.target.closest("[data-cursor]");
      if (mode === "label" && cursorTarget && label) {
        label.textContent = cursorTarget.dataset.cursor;
        ring.classList.add("is-label");
      } else {
        if (label) label.textContent = "";
        ring.classList.remove("is-label");
      }
    });

    frameEl.addEventListener("pointerleave", () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });
  }
})();
