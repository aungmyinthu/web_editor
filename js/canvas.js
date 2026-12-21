/* ==========================================================================
   beStudio Pro: Live Fluid Canvas, Direct Section Drag-Hover-Place,
   Global Custom Right-Click Menu with "Add" Submenu, Zoom & Interactive Runtime
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  let rootEl = null;
  let frameEl = null;
  let zoomStageEl = null;
  let scrollAreaEl = null;
  let selBarEl = null;
  let elTagEl = null;
  let dropIndEl = null;
  let dropLabelEl = null;
  let ctxMenuEl = null;
  let inputDebounce = null;
  let draggingSectionId = null;

  BS.canvas = {
    init() {
      rootEl = document.getElementById("canvas-root");
      frameEl = document.getElementById("canvas-frame");
      zoomStageEl = document.getElementById("canvas-zoom-stage");
      scrollAreaEl = document.getElementById("canvas-scroll-area");
      selBarEl = document.getElementById("canvas-selection-bar");
      elTagEl = document.getElementById("canvas-el-tag");
      dropIndEl = document.getElementById("canvas-drop-indicator");
      dropLabelEl = document.getElementById("drop-indicator-label");
      ctxMenuEl = document.getElementById("canvas-context-menu");

      bindSelectionAndEditing();
      bindSectionActionBar();
      bindGlobalContextMenu();
      bindDragAndDrop();
      bindUniversalFileDrop();
      bindInteractiveRuntime();
      initCustomCursorEngine();

      BS.on("workspace:resized", () => {
        updateZoomStageGeometry();
        positionSelectionOverlays();
      });
      window.addEventListener("resize", () => {
        updateZoomStageGeometry();
        positionSelectionOverlays();
      });
    },

    renderProject() {
      if (!rootEl || !frameEl) return;
      const p = BS.state.project;
      // Ensure saved Google Fonts are loaded
      (p.googleFonts || []).forEach((f) => BS.loadGoogleFont(f, false));
      frameEl.dataset.canvasTheme = p.canvasTheme || "dark";
      frameEl.dataset.look = p.look || "monochrome-dark";
      rootEl.innerHTML = p.html || "";
      ensureSectionIds();
      this.applyTokensAndStyles();
      this.applyCursorConfig();
      this.selectSection(BS.state.selectedSecId);
      requestAnimationFrame(() => updateZoomStageGeometry());
      BS.emit("canvas:rendered");
    },

    applyTokensAndStyles() {
      const p = BS.state.project;
      const tokenStyle = document.getElementById("canvas-custom-tokens");
      const cssStyle = document.getElementById("canvas-custom-css");
      const mg = p.masterGuide || {};

      const displayFont = mg.displayFont ? `"${mg.displayFont}", system-ui, sans-serif` : '"Plus Jakarta Sans", "Inter", system-ui, sans-serif';
      const bodyFont = mg.bodyFont ? `"${mg.bodyFont}", system-ui, sans-serif` : '"Inter", system-ui, sans-serif';
      const monoFont = mg.monoFont ? `"${mg.monoFont}", ui-monospace, monospace` : '"JetBrains Mono", ui-monospace, monospace';

      const customTokens = (p.customPalette || [])
        .map((c) => `  ${c.token}: ${c.value};`)
        .join("\n");

      const vars = Object.entries(p.tokens || {})
        .map(([k, v]) => `  ${k}: ${v};`)
        .join("\n");

      const fontFaces = (BS.state.assets || [])
        .filter((a) => a.kind === "font")
        .map((a) => `@font-face { font-family: "${a.fontFamily}"; src: url("${a.dataUrl}"); font-display: swap; }`)
        .join("\n");

      const baseSize = mg.baseSize || 16;
      const baseLh = mg.lineHeight || 1.6;
      const secPadY = mg.sectionPadY ?? 64;
      const maxW = mg.containerWidth || 1080;

      if (tokenStyle) {
        tokenStyle.textContent = `${fontFaces}
.canvas-frame {
${vars}
${customTokens}
  --c-font-display: ${displayFont};
  --c-font-body: ${bodyFont};
  --c-font-mono: ${monoFont};
}
.canvas-frame .site-root {
  font-size: ${baseSize}px;
  line-height: ${baseLh};
}
.canvas-frame .bs-section:not(.bs-nav):not(.bs-footer) {
  padding-top: ${secPadY}px;
  padding-bottom: ${secPadY}px;
}
.canvas-frame .bs-inner:not(.w-680):not(.w-900):not(.w-1280):not(.w-full) {
  max-width: ${maxW}px;
}`;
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
      const inp = document.getElementById("vp-width-input");
      if (inp && Number(inp.value) !== w) inp.value = String(w);
      updateZoomStageGeometry();
      updateDimsReadout();
      positionSelectionOverlays();
    },

    setZoom(scale) {
      const clamped = Math.max(0.4, Math.min(1.5, Number(scale) || 1));
      BS.state.zoom = Math.round(clamped * 100) / 100;
      if (frameEl) frameEl.style.transform = BS.state.zoom === 1 ? "" : `scale(${BS.state.zoom})`;
      const readout = document.getElementById("btn-zoom-reset");
      if (readout) readout.textContent = `${Math.round(BS.state.zoom * 100)}%`;
      updateZoomStageGeometry();
      updateDimsReadout();
      positionSelectionOverlays();
    },

    fitToScreen() {
      if (!scrollAreaEl) return;
      const avail = Math.max(320, scrollAreaEl.clientWidth - 64);
      const target = Math.min(1, avail / (BS.state.viewport || 1280));
      this.setZoom(Math.max(0.45, Math.floor(target * 20) / 20));
    },

    toggleGrid() {
      BS.state.gridVisible = !BS.state.gridVisible;
      const grid = document.getElementById("canvas-grid-overlay");
      const btn = document.getElementById("btn-grid-toggle");
      if (grid) grid.hidden = !BS.state.gridVisible;
      if (btn) btn.setAttribute("aria-pressed", BS.state.gridVisible ? "true" : "false");
      BS.playSound("click");
    },

    syncHTMLFromDOM(pushHist = true) {
      if (!rootEl) return;
      const clone = rootEl.cloneNode(true);
      clone.querySelectorAll(".is-selected, .has-nested-selection, .is-dragging-sec").forEach((n) => {
        n.classList.remove("is-selected", "has-nested-selection", "is-dragging-sec");
      });
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      clone.querySelectorAll("[draggable]").forEach((n) => {
        if (n.dataset.secId) n.removeAttribute("draggable");
      });
      BS.state.project.html = clone.innerHTML.trim();
      if (pushHist) BS.pushHistory("canvas-edit");
      BS.scheduleSave();
      requestAnimationFrame(() => updateZoomStageGeometry());
      BS.emit("canvas:mutated");
    },

    insertBlock(blockId, insertIndex = -1) {
      const block = BS.findBlockById(blockId);
      if (!block || !rootEl) return null;
      BS.recordRecentBlock(blockId);
      return this.insertRawHTML(block.create(), insertIndex);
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
      ensureSectionIds();
      this.syncHTMLFromDOM(true);
      this.selectSection(node.dataset.secId);
      node.scrollIntoView({ behavior: "smooth", block: "center" });
      BS.playSound("snap");
      BS.toast(`Added ${node.dataset.secLabel || "section"}`);
      return node;
    },

    selectSection(secId, specificEl = null) {
      if (!rootEl) return;
      rootEl.querySelectorAll(":scope > [data-sec-id]").forEach((s) => {
        s.classList.remove("is-selected", "has-nested-selection");
      });
      rootEl.querySelectorAll("[data-el-selected]").forEach((el) => el.removeAttribute("data-el-selected"));

      const sec = secId ? rootEl.querySelector(`:scope > [data-sec-id="${CSS.escape(secId)}"]`) : null;
      const isNested = !!(specificEl && sec && specificEl !== sec && sec.contains(specificEl));
      BS.state.selectedSecId = sec ? sec.dataset.secId : null;
      BS.state.selectedEl = isNested ? specificEl : sec;

      if (sec) {
        if (isNested) {
          sec.classList.add("has-nested-selection");
          specificEl.setAttribute("data-el-selected", "true");
        } else {
          sec.classList.add("is-selected");
        }
      }

      const crumb = document.getElementById("canvas-breadcrumb");
      if (crumb) {
        if (!sec) crumb.textContent = "Page";
        else if (isNested) crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"} / <${specificEl.tagName.toLowerCase()}>`;
        else crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"}`;
      }

      positionSelectionOverlays();
      BS.emit("selection:change", { secId: BS.state.selectedSecId, el: BS.state.selectedEl });
    },

    copySelectedSection() {
      const sec = getSection(BS.state.selectedSecId);
      if (!sec) return;
      const clone = sec.cloneNode(true);
      clone.classList.remove("is-selected", "has-nested-selection", "is-dragging-sec");
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      BS.state.copiedSectionHTML = clone.outerHTML;
      BS.toast(`Copied "${sec.dataset.secLabel || "Section"}"`);
    },

    pasteSectionBelow() {
      if (!BS.state.copiedSectionHTML || !rootEl) return;
      const temp = document.createElement("div");
      temp.innerHTML = BS.state.copiedSectionHTML;
      const node = temp.firstElementChild;
      if (!node) return;
      node.dataset.secId = BS.uid("sec");
      node.dataset.secLabel = `${node.dataset.secLabel || "Section"} copy`;
      const cur = getSection(BS.state.selectedSecId);
      if (cur) cur.after(node);
      else rootEl.appendChild(node);
      ensureSectionIds();
      this.syncHTMLFromDOM(true);
      this.selectSection(node.dataset.secId);
      BS.playSound("snap");
      BS.toast("Pasted section");
    },

    moveSection(secId, delta) {
      const sec = getSection(secId);
      if (!sec || !rootEl) return;
      if (delta < 0 && sec.previousElementSibling) rootEl.insertBefore(sec, sec.previousElementSibling);
      else if (delta > 0 && sec.nextElementSibling) rootEl.insertBefore(sec.nextElementSibling, sec);
      else return;
      this.syncHTMLFromDOM(true);
      positionSelectionOverlays();
      BS.playSound("click");
    },

    duplicateSection(secId) {
      const sec = getSection(secId);
      if (!sec || !rootEl) return;
      const clone = sec.cloneNode(true);
      clone.classList.remove("is-selected", "has-nested-selection", "is-dragging-sec");
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      clone.dataset.secId = BS.uid("sec");
      clone.dataset.secLabel = `${sec.dataset.secLabel || "Section"} copy`;
      sec.after(clone);
      ensureSectionIds();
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
      // Enable direct dragging of section container (disabled when clicking contenteditable text)
      child.setAttribute("draggable", "true");
    });
  }

  function updateDimsReadout() {
    const dims = document.getElementById("canvas-dims");
    if (dims) dims.textContent = `${BS.state.viewport}px · ${Math.round((BS.state.zoom || 1) * 100)}%`;
  }

  function updateZoomStageGeometry() {
    if (!zoomStageEl || !frameEl) return;
    const z = BS.state.zoom || 1;
    const rawW = BS.state.viewport || 1280;
    const rawH = Math.max(680, frameEl.scrollHeight || 680);
    zoomStageEl.style.width = `${Math.round(rawW * z)}px`;
    zoomStageEl.style.height = `${Math.round(rawH * z)}px`;
  }

  function positionSelectionOverlays() {
    if (!selBarEl || !rootEl) return;
    if (BS.state.mode === "preview" || !BS.state.selectedSecId) {
      selBarEl.hidden = true;
      if (elTagEl) elTagEl.hidden = true;
      return;
    }
    const sec = getSection(BS.state.selectedSecId);
    if (!sec) {
      selBarEl.hidden = true;
      if (elTagEl) elTagEl.hidden = true;
      return;
    }

    const el = BS.state.selectedEl;
    const isNested = !!(el && el !== sec && sec.contains(el));
    const lbl = document.getElementById("sec-action-label");
    if (lbl) lbl.textContent = sec.dataset.secLabel || "Section";
    const parentBtn = document.getElementById("btn-sec-parent");
    if (parentBtn) parentBtn.hidden = !isNested;

    selBarEl.style.top = `${Math.max(8, sec.offsetTop + 8)}px`;
    selBarEl.hidden = false;

    if (elTagEl) {
      if (isNested) {
        const frameRect = frameEl.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const z = BS.state.zoom || 1;
        const left = Math.max(6, (elRect.left - frameRect.left) / z);
        const top = Math.max(4, (elRect.top - frameRect.top) / z - 22);
        elTagEl.textContent = `<${el.tagName.toLowerCase()}>`;
        elTagEl.style.left = `${Math.round(left)}px`;
        elTagEl.style.top = `${Math.round(top)}px`;
        elTagEl.hidden = false;
      } else {
        elTagEl.hidden = true;
      }
    }
  }

  function bindSelectionAndEditing() {
    if (!rootEl) return;

    rootEl.addEventListener("click", (e) => {
      if (BS.state.mode === "preview") return;
      const target = e.target;
      if (target.closest("a")) e.preventDefault();
      const sec = target.closest("#canvas-root > [data-sec-id]");
      if (!sec) { BS.canvas.selectSection(null); return; }
      BS.canvas.selectSection(sec.dataset.secId, target);
    });

    rootEl.addEventListener("input", () => {
      if (BS.state.mode === "preview") return;
      clearTimeout(inputDebounce);
      inputDebounce = setTimeout(() => BS.canvas.syncHTMLFromDOM(true), 300);
    });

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
        if (act === "parent") BS.canvas.selectSection(id, null);
        if (act === "up") BS.canvas.moveSection(id, -1);
        if (act === "down") BS.canvas.moveSection(id, 1);
        if (act === "duplicate") BS.canvas.duplicateSection(id);
        if (act === "delete") BS.canvas.deleteSection(id);
        if (act === "code") BS.workspace.openPanel("code");
      });
    });

    // Drag Handle inside Section Action Bar
    const dragHandle = document.getElementById("sec-drag-handle");
    if (dragHandle) {
      dragHandle.addEventListener("dragstart", (e) => {
        const id = BS.state.selectedSecId;
        if (!id) { e.preventDefault(); return; }
        draggingSectionId = id;
        const sec = getSection(id);
        sec?.classList.add("is-dragging-sec");
        e.dataTransfer.setData("application/x-bestudio-layer", id);
        e.dataTransfer.effectAllowed = "move";
      });
      dragHandle.addEventListener("dragend", () => {
        if (draggingSectionId) getSection(draggingSectionId)?.classList.remove("is-dragging-sec");
        draggingSectionId = null;
        if (dropIndEl) dropIndEl.hidden = true;
      });
    }
  }

  // Global Custom Right-Click Context Menu replacing browser default + "Add" Submenu
  function bindGlobalContextMenu() {
    if (!ctxMenuEl) return;
    const addWrap = document.getElementById("ctx-add-wrap");
    const addTrigger = document.getElementById("ctx-add-trigger");
    const addSubmenu = document.getElementById("ctx-add-submenu");

    let ctxInsertIdx = -1;

    function buildAddSubmenu() {
      if (!addSubmenu) return;
      addSubmenu.innerHTML = "";
      BS.TOOL_CATEGORIES.forEach((cat) => {
        const header = document.createElement("div");
        header.className = "ctx-sub-cat";
        header.textContent = cat.name;
        addSubmenu.appendChild(header);

        cat.items.forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "menu-item menu-item-icon";
          btn.setAttribute("role", "menuitem");
          btn.innerHTML = `${BS.BLOCK_ICONS[item.id] || BS.BLOCK_ICONS.container}<span class="menu-item-title">${BS.esc(item.name)}</span>`;
          btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            ctxMenuEl.hidden = true;
            addSubmenu.hidden = true;
            BS.canvas.insertBlock(item.id, ctxInsertIdx);
          });
          addSubmenu.appendChild(btn);
        });
      });
    }

    if (addWrap && addSubmenu) {
      const showSub = () => {
        buildAddSubmenu();
        const rect = ctxMenuEl.getBoundingClientRect();
        addSubmenu.classList.toggle("open-left", rect.right + 245 > window.innerWidth);
        addSubmenu.hidden = false;
      };
      addWrap.addEventListener("mouseenter", showSub);
      addWrap.addEventListener("pointerenter", showSub);
      addWrap.addEventListener("mouseleave", () => { addSubmenu.hidden = true; });
      addTrigger?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (addSubmenu.hidden) showSub(); else addSubmenu.hidden = true;
      });
    }

    // Intercept right-click globally across the editor (allow native only in <input>/<textarea>)
    document.addEventListener("contextmenu", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      e.preventDefault();
      if (BS.state.mode === "preview") return;

      const sec = e.target.closest("#canvas-root > [data-sec-id]");
      const sections = rootEl ? Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]")) : [];

      if (sec) {
        BS.canvas.selectSection(sec.dataset.secId, e.target);
        ctxInsertIdx = sections.indexOf(sec) + 1;
      } else {
        ctxInsertIdx = sections.length;
      }

      const hasSec = !!BS.state.selectedSecId;
      ctxMenuEl.querySelectorAll("[data-ctx]").forEach((btn) => {
        const act = btn.dataset.ctx;
        if (act === "paste") btn.disabled = !BS.state.copiedSectionHTML;
        else if (act === "master-theme") btn.disabled = false;
        else btn.disabled = !hasSec;
      });

      const mw = 220, mh = 340;
      const x = Math.min(window.innerWidth - mw - 10, Math.max(8, e.clientX));
      const y = Math.min(window.innerHeight - mh - 10, Math.max(54, e.clientY));
      ctxMenuEl.style.left = `${x}px`;
      ctxMenuEl.style.top = `${y}px`;
      if (addSubmenu) addSubmenu.hidden = true;
      ctxMenuEl.hidden = false;
    });

    document.addEventListener("click", (e) => {
      if (ctxMenuEl && !ctxMenuEl.hidden && !ctxMenuEl.contains(e.target)) {
        ctxMenuEl.hidden = true;
        if (addSubmenu) addSubmenu.hidden = true;
      }
    });

    ctxMenuEl.querySelectorAll("[data-ctx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = BS.state.selectedSecId;
        const act = btn.dataset.ctx;
        ctxMenuEl.hidden = true;
        if (addSubmenu) addSubmenu.hidden = true;
        if (act === "master-theme") { BS.app.openMasterThemeModal(); return; }
        if (act === "paste") { BS.canvas.pasteSectionBelow(); return; }
        if (!id) return;
        if (act === "duplicate") BS.canvas.duplicateSection(id);
        if (act === "copy") BS.canvas.copySelectedSection();
        if (act === "up") BS.canvas.moveSection(id, -1);
        if (act === "down") BS.canvas.moveSection(id, 1);
        if (act === "code") BS.workspace.openPanel("code");
        if (act === "toggle-vis") {
          const sec = getSection(id);
          if (sec) { sec.style.display = sec.style.display === "none" ? "" : "none"; BS.canvas.syncHTMLFromDOM(true); }
        }
        if (act === "delete") BS.canvas.deleteSection(id);
      });
    });
  }

  // Direct Canvas Section Drag + Hover + Place AND Component Library Drag + Drop
  function bindDragAndDrop() {
    if (!rootEl || !dropIndEl) return;
    let currentInsertIdx = -1;

    // Allow dragging any section directly from non-text areas on the canvas
    rootEl.addEventListener("dragstart", (e) => {
      if (BS.state.mode === "preview") { e.preventDefault(); return; }
      // Let users select text cleanly inside contenteditable without triggering section drag
      const active = document.activeElement;
      if (active && active.isContentEditable && active.contains(e.target)) {
        e.preventDefault();
        return;
      }
      const sec = e.target.closest("#canvas-root > [data-sec-id]");
      if (!sec) return;
      draggingSectionId = sec.dataset.secId;
      sec.classList.add("is-dragging-sec");
      e.dataTransfer.setData("application/x-bestudio-layer", draggingSectionId);
      e.dataTransfer.effectAllowed = "move";
    });

    rootEl.addEventListener("dragend", () => {
      if (draggingSectionId) getSection(draggingSectionId)?.classList.remove("is-dragging-sec");
      draggingSectionId = null;
      dropIndEl.hidden = true;
    });

    rootEl.addEventListener("dragover", (e) => {
      const types = Array.from(e.dataTransfer.types || []);
      const isBlock = types.includes("application/x-bestudio-block");
      const isLayer = types.includes("application/x-bestudio-layer");
      if (!isBlock && !isLayer) return;

      e.preventDefault();
      e.dataTransfer.dropEffect = isBlock ? "copy" : "move";

      const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
      const rootRect = rootEl.getBoundingClientRect();
      const z = BS.state.zoom || 1;
      currentInsertIdx = sections.length;
      let yPos = rootEl.offsetHeight - 6;
      let labelText = "Place at bottom";

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (e.clientY < mid) {
          currentInsertIdx = i;
          yPos = (rect.top - rootRect.top) / z;
          labelText = `Place above ${sections[i].dataset.secLabel || "section"}`;
          break;
        }
      }
      dropIndEl.style.top = `${Math.max(4, yPos)}px`;
      if (dropLabelEl) dropLabelEl.textContent = labelText;
      dropIndEl.hidden = false;
    });

    rootEl.addEventListener("dragleave", (e) => {
      if (!rootEl.contains(e.relatedTarget)) dropIndEl.hidden = true;
    });

    rootEl.addEventListener("drop", (e) => {
      const blockId = e.dataTransfer.getData("application/x-bestudio-block");
      const layerSecId = e.dataTransfer.getData("application/x-bestudio-layer") || draggingSectionId;
      dropIndEl.hidden = true;

      if (blockId) {
        e.preventDefault();
        BS.canvas.insertBlock(blockId, currentInsertIdx);
      } else if (layerSecId) {
        e.preventDefault();
        const moving = getSection(layerSecId);
        const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
        if (!moving) return;
        moving.classList.remove("is-dragging-sec");
        const target = sections[currentInsertIdx];
        if (target && target !== moving) rootEl.insertBefore(moving, target);
        else if (!target) rootEl.appendChild(moving);
        draggingSectionId = null;
        BS.canvas.syncHTMLFromDOM(true);
        BS.canvas.selectSection(moving.dataset.secId);
        BS.playSound("snap");
        BS.toast(`Moved ${moving.dataset.secLabel || "section"}`);
      }
    });
  }

  function bindUniversalFileDrop() {
    const pane = document.getElementById("stage-canvas-pane");
    const overlay = document.getElementById("file-drop-overlay");
    if (!pane || !overlay) return;
    let dragDepth = 0;
    pane.addEventListener("dragenter", (e) => { if (e.dataTransfer?.types?.includes("Files")) { dragDepth++; overlay.hidden = false; } });
    pane.addEventListener("dragover", (e) => { if (e.dataTransfer?.types?.includes("Files")) e.preventDefault(); });
    pane.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (dragDepth === 0) overlay.hidden = true; });
    pane.addEventListener("drop", async (e) => {
      dragDepth = 0; overlay.hidden = true;
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length === 0) return;
      e.preventDefault();
      for (const file of files) await BS.ingestDroppedFile(file, true);
    });
  }

  BS.ingestDroppedFile = async function (file, insertToCanvas = false) {
    const name = file.name;
    const ext = name.split(".").pop().toLowerCase();
    if (["html", "htm"].includes(ext)) { openHtmlDropChoice(name, await file.text()); return; }
    if (ext === "md") {
      const compiled = compileSimpleMarkdown(await file.text());
      BS.canvas.insertRawHTML(`<article class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="markdown" data-sec-label="${BS.esc(name)}"><div class="bs-inner bs-essay">${compiled}</div></article>`);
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
      id: BS.uid("asset"), name, ext, kind, size: file.size, dataUrl,
      fontFamily: kind === "font" ? name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "") : undefined,
      addedAt: Date.now()
    };
    BS.state.assets.unshift(asset);
    await BS.vfs.put("assets", asset);
    BS.emit("assets:change", BS.state.assets);
    if (kind === "font") { BS.canvas.applyTokensAndStyles(); BS.toast(`Registered font "${asset.fontFamily}"`); return; }
    if (insertToCanvas) BS.insertAssetToCanvas(asset);
    else BS.toast(`Added ${name} to Assets`);
  };

  BS.insertAssetToCanvas = function (asset) {
    if (asset.kind === "image") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="figure" data-sec-label="${BS.esc(asset.name)}"><div class="bs-inner w-900"><figure style="margin:0;"><div class="bs-media-box"><img src="${asset.dataUrl}" alt="${BS.esc(asset.name.replace(/\.[^.]+$/, ""))}"></div><figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">${BS.esc(asset.name)}</figcaption></figure></div></section>`);
    } else if (asset.kind === "video") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="video" data-sec-label="${BS.esc(asset.name)}"><div class="bs-inner w-900"><video controls playsinline style="width:100%;border-radius:var(--c-radius);" src="${asset.dataUrl}"></video></div></section>`);
    } else if (asset.kind === "audio") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="audio" data-sec-label="${BS.esc(asset.name)}"><div class="bs-inner w-680"><div class="bs-card"><p style="margin-bottom:10px;" contenteditable="true">${BS.esc(asset.name)}</p><audio controls style="width:100%;" src="${asset.dataUrl}"></audio></div></div></section>`);
    }
  };

  function readAsDataUrl(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  }

  function compileSimpleMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = []; let inList = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { if (inList) { out.push("</ul>"); inList = false; } continue; }
      if (line.startsWith("### ")) out.push(`<h3 contenteditable="true">${BS.esc(line.slice(4))}</h3>`);
      else if (line.startsWith("## ")) out.push(`<h2 contenteditable="true">${BS.esc(line.slice(3))}</h2>`);
      else if (line.startsWith("# ")) out.push(`<h1 contenteditable="true">${BS.esc(line.slice(2))}</h1>`);
      else if (line.startsWith("> ")) out.push(`<blockquote class="bs-quote-block"><p contenteditable="true">${BS.esc(line.slice(2))}</p></blockquote>`);
      else if (line.startsWith("- ") || line.startsWith("* ")) { if (!inList) { out.push("<ul>"); inList = true; } out.push(`<li contenteditable="true">${BS.esc(line.slice(2))}</li>`); }
      else { if (inList) { out.push("</ul>"); inList = false; } out.push(`<p contenteditable="true">${BS.esc(line).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`); }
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
    btnComp.onclick = () => { modal.hidden = true; BS.canvas.insertRawHTML(htmlText); };
    btnExt.onclick = async () => {
      modal.hidden = true;
      if (BS.installExtensionHTML) await BS.installExtensionHTML(name.replace(/\.html?$/i, ""), htmlText);
      BS.workspace.openPanel("extensions");
    };
  }

  function bindInteractiveRuntime() {
    if (!rootEl) return;
    rootEl.addEventListener("click", (e) => {
      const billBtn = e.target.closest("[data-billing]");
      if (billBtn) {
        const container = billBtn.closest('[data-interactive="pricing"]');
        if (!container) return;
        const interval = billBtn.dataset.billing;
        container.querySelectorAll("[data-billing]").forEach((b) => b.classList.toggle("is-active", b === billBtn));
        container.querySelectorAll("[data-price-monthly]").forEach((el) => { el.textContent = interval === "yearly" ? el.dataset.priceYearly : el.dataset.priceMonthly; });
        BS.playSound("click"); return;
      }
      const tabBtn = e.target.closest("[data-tab-target]");
      if (tabBtn) {
        const container = tabBtn.closest('[data-interactive="tabs"]');
        if (!container) return;
        const target = tabBtn.dataset.tabTarget;
        container.querySelectorAll("[data-tab-target]").forEach((b) => { const a = b === tabBtn; b.classList.toggle("is-active", a); b.setAttribute("aria-selected", a ? "true" : "false"); });
        container.querySelectorAll("[data-tab-panel]").forEach((p) => { p.hidden = p.dataset.tabPanel !== target; });
        BS.playSound("click"); return;
      }
      const copyBtn = e.target.closest("[data-copy-trigger]");
      if (copyBtn) {
        const code = copyBtn.closest('[data-interactive="copy-code"]')?.querySelector("code")?.textContent || "";
        navigator.clipboard?.writeText(code);
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = "Copy code"; }, 1400);
        BS.playSound("click"); return;
      }
      const th = e.target.closest("th[data-sort-col]");
      if (th) {
        const tbody = th.closest("table")?.querySelector("tbody");
        if (!tbody) return;
        const idx = Number(th.dataset.sortCol), asc = th.dataset.sortDir !== "asc";
        th.dataset.sortDir = asc ? "asc" : "desc";
        Array.from(tbody.querySelectorAll("tr")).sort((a, b) => {
          const av = a.children[idx]?.textContent.trim() || "", bv = b.children[idx]?.textContent.trim() || "";
          const an = parseFloat(av), bn = parseFloat(bv);
          return !isNaN(an) && !isNaN(bn) ? (asc ? an - bn : bn - an) : (asc ? av.localeCompare(bv) : bv.localeCompare(av));
        }).forEach((r) => tbody.appendChild(r));
        BS.playSound("click");
      }
    });
    rootEl.addEventListener("input", (e) => {
      if (e.target.classList.contains("bs-compare-range")) {
        e.target.closest(".bs-compare")?.style.setProperty("--compare-pos", `${e.target.value}%`);
      }
    });
    rootEl.addEventListener("submit", (e) => {
      const form = e.target.closest('[data-interactive="form"]');
      if (!form) return;
      e.preventDefault();
      const status = form.querySelector(".bs-form-status");
      if (status) status.hidden = false;
      BS.playSound("save");
    });
    rootEl.addEventListener("pointermove", (e) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mag = e.target.closest("[data-magnetic]");
      if (!mag) return;
      const strength = Math.min(0.35, Math.max(0.05, parseFloat(mag.dataset.magnetic) || 0.2));
      const rect = mag.getBoundingClientRect();
      mag.style.transform = `translate3d(${((e.clientX - (rect.left + rect.width / 2)) * strength).toFixed(1)}px, ${((e.clientY - (rect.top + rect.height / 2)) * strength).toFixed(1)}px, 0)`;
    });
    rootEl.addEventListener("pointerout", (e) => { const mag = e.target.closest("[data-magnetic]"); if (mag) mag.style.transform = ""; });
  }

  function initCustomCursorEngine() {
    const dot = document.getElementById("cc-dot");
    const ring = document.getElementById("cc-ring");
    const label = document.getElementById("cc-label");
    if (!frameEl || !dot || !ring) return;
    let tx = 0, ty = 0, rx = 0, ry = 0, visible = false, rafId = null;
    function tick() {
      const lerp = BS.state.project.cursor?.lerp || 0.18;
      rx += (tx - rx) * lerp; ry += (ty - ry) * lerp;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      if (visible) rafId = requestAnimationFrame(tick); else rafId = null;
    }
    frameEl.addEventListener("pointermove", (e) => {
      const mode = BS.state.project.cursor?.mode;
      if (!mode || mode === "none") return;
      const rect = frameEl.getBoundingClientRect(), z = BS.state.zoom || 1;
      tx = (e.clientX - rect.left) / z; ty = (e.clientY - rect.top) / z;
      if (!visible) { visible = true; rx = tx; ry = ty; dot.style.opacity = "1"; ring.style.opacity = "1"; if (!rafId) rafId = requestAnimationFrame(tick); }
      const cursorTarget = e.target.closest("[data-cursor]");
      if (mode === "label" && cursorTarget && label) { label.textContent = cursorTarget.dataset.cursor; ring.classList.add("is-label"); }
      else { if (label) label.textContent = ""; ring.classList.remove("is-label"); }
    });
    frameEl.addEventListener("pointerleave", () => { visible = false; dot.style.opacity = "0"; ring.style.opacity = "0"; });
  }
})();
