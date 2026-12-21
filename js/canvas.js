/* ==========================================================================
   beStudio Pro: 12-Column Sandbox Canvas, Live Section Resize Handles,
   Side-by-Side Drag-Drop, Hover-Safe Right-Click Add Submenu & Interactive Engine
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
  let sideIndEl = null;
  let sideLabelEl = null;
  let resizeRightEl = null;
  let resizeBottomEl = null;
  let resizeBadgeEl = null;
  let mediaBarEl = null;
  let mediaAdjustPopEl = null;
  let mediaDropHiEl = null;
  let mediaDropPillEl = null;
  let mediaResizeRightEl = null;
  let mediaResizeBottomEl = null;
  let mediaResizeCornerEl = null;
  let directMediaInputEl = null;
  let ctxMenuEl = null;
  let inputDebounce = null;
  let draggingSectionId = null;
  let pendingUploadTarget = null;
  let pendingUploadMode = "replace"; // "replace" | "insert" | "replace-div" | "set-bg"
  let pendingInsertIdx = -1;
  let activeMediaTarget = null;
  let mediaPanMode = false;
  let ctxMediaTarget = null;
  let ctxContainerTarget = null;
  let ctxDivTarget = null;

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
      sideIndEl = document.getElementById("canvas-side-indicator");
      sideLabelEl = document.getElementById("side-indicator-label");
      resizeRightEl = document.getElementById("sec-resize-right");
      resizeBottomEl = document.getElementById("sec-resize-bottom");
      resizeBadgeEl = document.getElementById("sec-resize-badge");
      mediaBarEl = document.getElementById("canvas-media-bar");
      mediaAdjustPopEl = document.getElementById("media-adjust-popover");
      mediaDropHiEl = document.getElementById("media-drop-highlight");
      mediaDropPillEl = document.getElementById("media-drop-pill");
      mediaResizeRightEl = document.getElementById("media-resize-right");
      mediaResizeBottomEl = document.getElementById("media-resize-bottom");
      mediaResizeCornerEl = document.getElementById("media-resize-corner");
      directMediaInputEl = document.getElementById("direct-media-input");
      ctxMenuEl = document.getElementById("canvas-context-menu");

      bindSelectionAndEditing();
      bindSectionActionBar();
      bindSectionResizeHandles();
      bindDirectMediaEditing();
      bindGlobalContextMenu();
      bindDragAndDrop();
      bindUniversalFileDrop();
      bindClipboardMediaPaste();
      bindInteractiveRuntime();
      initCustomCursorEngine();

      BS.on("workspace:resized", () => { updateZoomStageGeometry(); positionSelectionOverlays(); });
      window.addEventListener("resize", () => { updateZoomStageGeometry(); positionSelectionOverlays(); });
    },

    renderProject() {
      if (!rootEl || !frameEl) return;
      const p = BS.state.project;
      (p.googleFonts || []).forEach((f) => BS.loadGoogleFont(f, false));
      frameEl.dataset.canvasTheme = p.canvasTheme || "dark";
      frameEl.dataset.look = p.look || "monochrome-dark";
      rootEl.innerHTML = p.html || "";
      ensureSectionIds();
      BS.charts?.hydrateAll(rootEl);
      hydrateBeUIPills(rootEl);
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

      const customTokens = (p.customPalette || []).map((c) => `  ${c.token}: ${c.value};`).join("\n");
      const vars = Object.entries(p.tokens || {}).map(([k, v]) => `  ${k}: ${v};`).join("\n");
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
.canvas-frame .site-root { font-size: ${baseSize}px; line-height: ${baseLh}; }
.canvas-frame .bs-section:not(.bs-nav):not(.bs-footer) { padding-top: ${secPadY}px; padding-bottom: ${secPadY}px; }
.canvas-frame .bs-inner:not(.w-680):not(.w-900):not(.w-1280):not(.w-full) { max-width: ${maxW}px; }`;
      }
      if (cssStyle) cssStyle.textContent = p.customCSS || "";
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

    setSectionSpan(secId, spanCols) {
      const sec = getSection(secId);
      if (!sec) return;
      const allowed = [3, 4, 5, 6, 7, 8, 9, 12];
      const clamped = allowed.reduce((prev, curr) => Math.abs(curr - spanCols) < Math.abs(prev - spanCols) ? curr : prev, 12);
      sec.setAttribute("data-col-span", String(clamped));
      this.syncHTMLFromDOM(true);
      positionSelectionOverlays();
      BS.workspace.refreshPanel("inspector");
      BS.playSound("snap");
      BS.toast(`Section width: ${clamped} / 12 cols (${Math.round((clamped / 12) * 100)}%)`);
    },

    syncHTMLFromDOM(pushHist = true) {
      if (!rootEl) return;
      const clone = rootEl.cloneNode(true);
      clone.querySelectorAll(".is-selected, .has-nested-selection, .is-dragging-sec, .is-panning-media").forEach((n) => {
        n.classList.remove("is-selected", "has-nested-selection", "is-dragging-sec", "is-panning-media");
      });
      clone.querySelectorAll("[data-el-selected]").forEach((n) => n.removeAttribute("data-el-selected"));
      clone.querySelectorAll("[draggable]").forEach((n) => { if (n.dataset.secId) n.removeAttribute("draggable"); });
      BS.state.project.html = clone.innerHTML.trim();
      BS.pages?.syncActiveHtml(BS.state.project.html);
      if (pushHist) BS.pushHistory("canvas-edit");
      BS.scheduleSave();
      requestAnimationFrame(() => { updateZoomStageGeometry(); positionSelectionOverlays(); });
      BS.emit("canvas:mutated");
    },

    resolveMediaTarget(el) {
      return resolveMediaTarget(el);
    },

    openDirectMediaUpload(target) {
      const media = resolveMediaTarget(target) || target;
      if (!media || !directMediaInputEl) return;
      pendingUploadMode = "replace";
      pendingUploadTarget = media;
      if (media.tagName === "VIDEO") directMediaInputEl.accept = "video/*,image/*";
      else if (media.tagName === "AUDIO") directMediaInputEl.accept = "audio/*";
      else directMediaInputEl.accept = "image/*,video/*,.svg";
      directMediaInputEl.value = "";
      directMediaInputEl.click();
    },

    openInsertMediaUpload(container, accept = "image/*,video/*,.svg", fallbackIdx = -1) {
      if (!directMediaInputEl) return;
      pendingUploadMode = "insert";
      pendingUploadTarget = container || null;
      pendingInsertIdx = fallbackIdx;
      directMediaInputEl.accept = accept;
      directMediaInputEl.value = "";
      directMediaInputEl.click();
    },

    openReplaceDivUpload(divEl, asBackground = false) {
      if (!divEl || !directMediaInputEl) return;
      pendingUploadMode = asBackground ? "set-bg" : "replace-div";
      pendingUploadTarget = divEl;
      directMediaInputEl.accept = asBackground ? "image/*,.svg" : "image/*,video/*,.svg";
      directMediaInputEl.value = "";
      directMediaInputEl.click();
    },

    replaceDivWithMedia(divEl, url, alt = "Uploaded image", kind = "image") {
      if (!divEl || !url || !rootEl?.contains(divEl)) return null;
      const cleanAlt = alt || "Uploaded image";
      divEl.style.overflow = "hidden";
      if (!divEl.style.borderRadius && divEl.classList.contains("bs-card")) {
        divEl.style.padding = "0";
      }
      if (!divEl.style.minHeight && divEl.offsetHeight < 80) {
        divEl.style.minHeight = "220px";
      }
      if (kind === "video") {
        divEl.innerHTML = `<video controls playsinline style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;" src="${url}"></video>`;
      } else {
        divEl.innerHTML = `<img src="${url}" alt="${BS.esc(cleanAlt)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;">`;
      }
      const mediaEl = divEl.querySelector("img, video") || divEl;
      const sec = divEl.closest("#canvas-root > [data-sec-id]") || (divEl.dataset?.secId ? divEl : null);
      this.syncHTMLFromDOM(true);
      if (sec) this.selectSection(sec.dataset.secId, mediaEl);
      BS.workspace.refreshPanel("inspector");
      BS.playSound("snap");
      BS.toast(`Replaced area with ${kind === "video" ? "video" : "image"}: ${cleanAlt}`);
      return mediaEl;
    },

    setDivBackgroundImage(divEl, url, alt = "Background image") {
      if (!divEl || !url || !rootEl?.contains(divEl)) return null;
      divEl.style.backgroundImage = `url("${url}")`;
      divEl.style.backgroundSize = "cover";
      divEl.style.backgroundPosition = "center";
      divEl.style.backgroundRepeat = "no-repeat";
      const sec = divEl.closest("#canvas-root > [data-sec-id]") || (divEl.dataset?.secId ? divEl : null);
      this.syncHTMLFromDOM(true);
      if (sec) this.selectSection(sec.dataset.secId, divEl);
      BS.workspace.refreshPanel("inspector");
      BS.playSound("snap");
      BS.toast(`Applied background image: ${alt}`);
      return divEl;
    },

    insertMediaInsideContainer(container, url, alt = "Uploaded media", kind = "image", fallbackIdx = -1) {
      if (!url) return null;
      const cleanAlt = alt || "Uploaded media";
      if (!container || !rootEl || !rootEl.contains(container)) {
        const asset = { kind: kind === "video" ? "video" : "image", name: cleanAlt, dataUrl: url };
        BS.insertAssetToCanvas(asset, fallbackIdx);
        return null;
      }

      const figure = document.createElement("figure");
      figure.className = "bs-inline-media";
      figure.style.cssText = "margin:18px 0 0;width:100%;";
      const box = document.createElement("div");
      box.className = "bs-media-box";
      if (kind === "video") {
        box.innerHTML = `<video controls playsinline style="width:100%;height:100%;object-fit:cover;display:block;" src="${url}"></video>`;
      } else {
        box.innerHTML = `<img src="${url}" alt="${BS.esc(cleanAlt)}">`;
      }
      figure.appendChild(box);
      container.appendChild(figure);

      const mediaEl = box.querySelector("img, video") || box;
      const sec = container.closest("#canvas-root > [data-sec-id]") || (container.dataset?.secId ? container : null);
      this.syncHTMLFromDOM(true);
      if (sec) this.selectSection(sec.dataset.secId, mediaEl);
      BS.workspace.refreshPanel("inspector");
      BS.playSound("snap");
      BS.toast(kind === "video" ? `Added video inside "${sec?.dataset?.secLabel || "section"}"` : `Added image inside "${sec?.dataset?.secLabel || "section"}"`);
      return mediaEl;
    },

    applyMediaUrlToTarget(target, url, alt = "Uploaded media", kind = "image") {
      if (!target || !url) return null;
      let nextSelected = target;
      const cleanAlt = alt || "Uploaded media";

      if (target.classList?.contains("bs-compare-layer")) {
        target.style.backgroundImage = `url("${url}")`;
        target.style.backgroundSize = "cover";
        target.style.backgroundPosition = "center";
        const span = target.querySelector(":scope > span");
        if (span) span.style.display = "none";
      } else if (target.tagName === "VIDEO") {
        target.src = url;
        const srcEl = target.querySelector("source");
        if (srcEl) srcEl.src = url;
        target.load();
      } else if (target.tagName === "AUDIO") {
        target.src = url;
        target.load();
      } else if (target.tagName === "IMG") {
        if (kind === "video") {
          const vid = document.createElement("video");
          vid.controls = true;
          vid.playsInline = true;
          vid.src = url;
          vid.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
          target.replaceWith(vid);
          nextSelected = vid;
        } else {
          target.src = url;
          target.alt = cleanAlt;
        }
      } else if (target.classList?.contains("bs-media-box") || target.classList?.contains("bs-img-card-media")) {
        if (kind === "video") {
          target.innerHTML = `<video controls playsinline style="width:100%;height:100%;object-fit:cover;display:block;" src="${url}"></video>`;
          nextSelected = target.querySelector("video") || target;
        } else {
          target.innerHTML = `<img src="${url}" alt="${BS.esc(cleanAlt)}">`;
          nextSelected = target.querySelector("img") || target;
        }
      } else if (target.style?.backgroundImage && target.style.backgroundImage.includes("url(")) {
        target.style.backgroundImage = `url("${url}")`;
        target.style.backgroundSize = "cover";
        target.style.backgroundPosition = "center";
      }

      const sec = nextSelected.closest("#canvas-root > [data-sec-id]");
      this.syncHTMLFromDOM(true);
      if (sec) this.selectSection(sec.dataset.secId, nextSelected);
      BS.workspace.refreshPanel("inspector");
      BS.playSound("snap");
      BS.toast(kind === "video" ? `Uploaded video: ${cleanAlt}` : `Updated media: ${cleanAlt}`);
      return nextSelected;
    },

    insertBlock(blockId, insertIndex = -1, colSpan = 12) {
      const block = BS.findBlockById(blockId);
      if (!block || !rootEl) return null;
      BS.recordRecentBlock(blockId);
      return this.insertRawHTML(block.create(), insertIndex, colSpan);
    },

    insertRawHTML(htmlString, insertIndex = -1, colSpan = 12) {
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
      if (!node.getAttribute("data-col-span") || colSpan !== 12) {
        node.setAttribute("data-col-span", String(colSpan));
      }
      const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
      if (insertIndex >= 0 && insertIndex < sections.length) rootEl.insertBefore(node, sections[insertIndex]);
      else rootEl.appendChild(node);
      ensureSectionIds();
      BS.charts?.hydrateAll(node);
      hydrateBeUIPills(node);
      this.syncHTMLFromDOM(true);
      this.selectSection(node.dataset.secId);
      node.scrollIntoView({ behavior: "smooth", block: "center" });
      BS.playSound("snap");
      BS.toast(`Added ${node.dataset.secLabel || "section"}`);
      return node;
    },

    selectSection(secId, specificEl = null) {
      if (!rootEl) return;
      clearMediaPanMode();
      rootEl.querySelectorAll(":scope > [data-sec-id]").forEach((s) => s.classList.remove("is-selected", "has-nested-selection"));
      rootEl.querySelectorAll("[data-el-selected]").forEach((el) => el.removeAttribute("data-el-selected"));

      const sec = secId ? rootEl.querySelector(`:scope > [data-sec-id="${CSS.escape(secId)}"]`) : null;
      const resolvedMedia = specificEl && sec && sec.contains(specificEl) ? resolveMediaTarget(specificEl) : null;
      const effectiveEl = resolvedMedia || specificEl;
      const isNested = !!(effectiveEl && sec && effectiveEl !== sec && sec.contains(effectiveEl));
      BS.state.selectedSecId = sec ? sec.dataset.secId : null;
      BS.state.selectedEl = isNested ? effectiveEl : sec;
      activeMediaTarget = resolvedMedia;
      if (mediaAdjustPopEl) mediaAdjustPopEl.hidden = true;
      document.getElementById("btn-media-adjust")?.setAttribute("aria-expanded", "false");

      if (sec) {
        if (isNested) {
          sec.classList.add("has-nested-selection");
          effectiveEl.setAttribute("data-el-selected", "true");
        } else {
          sec.classList.add("is-selected");
        }
      }

      const crumb = document.getElementById("canvas-breadcrumb");
      if (crumb) {
        const span = sec?.getAttribute("data-col-span") || "12";
        if (!sec) crumb.textContent = "Page";
        else if (isNested) crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"} (${span}/12) / <${effectiveEl.tagName.toLowerCase()}>`;
        else crumb.textContent = `Page / ${sec.dataset.secLabel || "Section"} (${span}/12 cols)`;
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
      if (cur) cur.after(node); else rootEl.appendChild(node);
      ensureSectionIds();
      BS.charts?.hydrateAll(node);
      hydrateBeUIPills(node);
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
      BS.charts?.hydrateAll(clone);
      hydrateBeUIPills(clone);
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
      if (!child.getAttribute("data-col-span")) child.setAttribute("data-col-span", "12");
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

  function resolveMediaTarget(el) {
    if (!el || !rootEl || !rootEl.contains(el)) return null;
    if (el.tagName === "IMG" || el.tagName === "VIDEO" || el.tagName === "AUDIO") return el;
    const compareLayer = el.closest(".bs-compare-layer");
    if (compareLayer && rootEl.contains(compareLayer)) return compareLayer;
    const cardMedia = el.closest(".bs-img-card-media");
    if (cardMedia && rootEl.contains(cardMedia)) return cardMedia.querySelector("img, video") || cardMedia;
    const mediaBox = el.closest(".bs-media-box");
    if (mediaBox && rootEl.contains(mediaBox)) return mediaBox.querySelector("img, video") || mediaBox;
    return null;
  }

  function getMediaBox(target) {
    if (!target) return null;
    if (target.classList?.contains("bs-compare-layer")) return target;
    return target.closest(".bs-media-box, .bs-img-card-media") || target;
  }

  function clearMediaPanMode() {
    mediaPanMode = false;
    rootEl?.querySelectorAll(".is-panning-media").forEach((n) => n.classList.remove("is-panning-media"));
    const panBtn = document.getElementById("btn-media-pan");
    if (panBtn) panBtn.setAttribute("aria-pressed", "false");
  }

  function positionSelectionOverlays() {
    const hideMediaOverlays = () => {
      if (mediaBarEl) mediaBarEl.hidden = true;
      if (mediaAdjustPopEl) mediaAdjustPopEl.hidden = true;
      if (mediaResizeRightEl) mediaResizeRightEl.hidden = true;
      if (mediaResizeBottomEl) mediaResizeBottomEl.hidden = true;
      if (mediaResizeCornerEl) mediaResizeCornerEl.hidden = true;
    };
    const hideAll = () => {
      if (selBarEl) selBarEl.hidden = true;
      if (elTagEl) elTagEl.hidden = true;
      if (resizeRightEl) resizeRightEl.hidden = true;
      if (resizeBottomEl) resizeBottomEl.hidden = true;
      hideMediaOverlays();
    };

    if (!selBarEl || !rootEl || BS.state.mode === "preview" || !BS.state.selectedSecId) {
      hideAll(); return;
    }
    const sec = getSection(BS.state.selectedSecId);
    if (!sec) { hideAll(); return; }

    const el = BS.state.selectedEl;
    const isNested = !!(el && el !== sec && sec.contains(el));
    const curSpan = sec.getAttribute("data-col-span") || "12";

    const lbl = document.getElementById("sec-action-label");
    if (lbl) lbl.textContent = sec.dataset.secLabel || "Section";
    const parentBtn = document.getElementById("btn-sec-parent");
    if (parentBtn) parentBtn.hidden = !isNested;

    selBarEl.querySelectorAll("[data-sec-span]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.secSpan === curSpan);
    });

    const secLeft = sec.offsetLeft;
    const secTop = sec.offsetTop;
    const secW = sec.offsetWidth;
    const secH = sec.offsetHeight;

    // Anchor floating toolbar neatly inside the selected section's right edge
    const barW = selBarEl.offsetWidth || 320;
    const barLeft = Math.max(8, Math.min(frameEl.offsetWidth - barW - 8, secLeft + secW - barW - 8));
    selBarEl.style.top = `${Math.max(8, secTop + 8)}px`;
    selBarEl.style.left = `${Math.round(barLeft)}px`;
    selBarEl.style.right = "auto";
    selBarEl.hidden = false;

    // Position Right-edge column resize handle & Bottom-edge height resize handle
    if (resizeRightEl) {
      resizeRightEl.style.left = `${Math.max(0, secLeft + secW - 7)}px`;
      resizeRightEl.style.top = `${secTop + 12}px`;
      resizeRightEl.style.height = `${Math.max(36, secH - 24)}px`;
      resizeRightEl.hidden = false;
    }
    if (resizeBottomEl) {
      resizeBottomEl.style.left = `${secLeft + 16}px`;
      resizeBottomEl.style.top = `${secTop + secH - 7}px`;
      resizeBottomEl.style.width = `${Math.max(40, secW - 32)}px`;
      resizeBottomEl.hidden = false;
    }

    const mediaTarget = activeMediaTarget && rootEl.contains(activeMediaTarget) ? activeMediaTarget : null;
    if (mediaTarget && mediaBarEl) {
      const box = getMediaBox(mediaTarget);
      const frameRect = frameEl.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();
      const z = BS.state.zoom || 1;
      const mLeft = (boxRect.left - frameRect.left) / z;
      const mTop = (boxRect.top - frameRect.top) / z;
      const mW = boxRect.width / z;
      const mH = boxRect.height / z;

      const isImgOrVid = mediaTarget.tagName === "IMG" || mediaTarget.tagName === "VIDEO";
      const fitLbl = document.getElementById("media-fit-lbl");
      if (fitLbl) {
        const curFit = mediaTarget.classList?.contains("bs-compare-layer")
          ? (mediaTarget.style.backgroundSize === "contain" ? "Contain" : "Cover")
          : (mediaTarget.style.objectFit === "contain" ? "Contain" : "Cover");
        fitLbl.textContent = curFit;
      }
      const panBtn = document.getElementById("btn-media-pan");
      if (panBtn) panBtn.hidden = !(isImgOrVid || mediaTarget.classList?.contains("bs-compare-layer"));

      mediaBarEl.hidden = false;
      const mbW = mediaBarEl.offsetWidth || 340;
      const mbH = mediaBarEl.offsetHeight || 36;
      const idealLeft = Math.max(8, Math.min(frameEl.offsetWidth - mbW - 8, mLeft));
      let idealTop = mTop - mbH - 8;
      if (idealTop < 8) idealTop = mTop + 8;
      // Avoid sitting directly on top of the section selection bar
      if (Math.abs(idealTop - (secTop + 8)) < 34 && idealLeft + mbW > barLeft - 8) {
        idealTop = mTop + mH + 8;
      }
      mediaBarEl.style.left = `${Math.round(idealLeft)}px`;
      mediaBarEl.style.top = `${Math.max(8, Math.round(idealTop))}px`;

      const showMediaHandles = !mediaTarget.classList?.contains("bs-compare-layer") && mediaTarget.tagName !== "AUDIO";
      if (showMediaHandles && mediaResizeRightEl && mediaResizeBottomEl && mediaResizeCornerEl) {
        mediaResizeRightEl.style.left = `${Math.round(mLeft + mW - 7)}px`;
        mediaResizeRightEl.style.top = `${Math.round(mTop + 10)}px`;
        mediaResizeRightEl.style.height = `${Math.max(24, Math.round(mH - 20))}px`;
        mediaResizeRightEl.hidden = false;

        mediaResizeBottomEl.style.left = `${Math.round(mLeft + 10)}px`;
        mediaResizeBottomEl.style.top = `${Math.round(mTop + mH - 7)}px`;
        mediaResizeBottomEl.style.width = `${Math.max(24, Math.round(mW - 20))}px`;
        mediaResizeBottomEl.hidden = false;

        mediaResizeCornerEl.style.left = `${Math.round(mLeft + mW - 6)}px`;
        mediaResizeCornerEl.style.top = `${Math.round(mTop + mH - 6)}px`;
        mediaResizeCornerEl.hidden = false;
      } else {
        if (mediaResizeRightEl) mediaResizeRightEl.hidden = true;
        if (mediaResizeBottomEl) mediaResizeBottomEl.hidden = true;
        if (mediaResizeCornerEl) mediaResizeCornerEl.hidden = true;
      }
      if (elTagEl) elTagEl.hidden = true;
    } else {
      hideMediaOverlays();
      if (elTagEl) {
        if (isNested) {
          const frameRect = frameEl.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          const z = BS.state.zoom || 1;
          elTagEl.textContent = `<${el.tagName.toLowerCase()}>`;
          elTagEl.style.left = `${Math.max(6, Math.round((elRect.left - frameRect.left) / z))}px`;
          elTagEl.style.top = `${Math.max(4, Math.round((elRect.top - frameRect.top) / z - 22))}px`;
          elTagEl.hidden = false;
        } else {
          elTagEl.hidden = true;
        }
      }
    }
  }

  // Live Sandbox Resize Handles (Right-edge 12-col snap + Bottom-edge height)
  function bindSectionResizeHandles() {
    if (resizeRightEl) {
      resizeRightEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const sec = getSection(BS.state.selectedSecId);
        if (!sec || !frameEl) return;
        const z = BS.state.zoom || 1;
        const frameW = frameEl.offsetWidth || 1280;
        const startX = e.clientX;
        const origW = sec.offsetWidth;
        const allowed = [3, 4, 6, 8, 9, 12];
        let lastSpan = Number(sec.getAttribute("data-col-span")) || 12;

        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / z;
          const nextW = Math.max(frameW * 0.22, Math.min(frameW, origW + dx));
          const rawCols = Math.round((nextW / frameW) * 12);
          const snapped = allowed.reduce((p, c) => Math.abs(c - rawCols) < Math.abs(p - rawCols) ? c : p, 12);
          if (snapped !== lastSpan) {
            lastSpan = snapped;
            sec.setAttribute("data-col-span", String(snapped));
            positionSelectionOverlays();
          }
          if (resizeBadgeEl) {
            resizeBadgeEl.textContent = `${lastSpan} / 12 cols · ${Math.round((lastSpan / 12) * 100)}%`;
            resizeBadgeEl.style.left = `${Math.min(frameW - 140, Math.max(10, sec.offsetLeft + sec.offsetWidth - 110))}px`;
            resizeBadgeEl.style.top = `${Math.max(10, sec.offsetTop + sec.offsetHeight / 2 - 14)}px`;
            resizeBadgeEl.hidden = false;
          }
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (resizeBadgeEl) resizeBadgeEl.hidden = true;
          BS.canvas.syncHTMLFromDOM(true);
          BS.workspace.refreshPanel("inspector");
          BS.playSound("snap");
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }

    if (resizeBottomEl) {
      resizeBottomEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const sec = getSection(BS.state.selectedSecId);
        if (!sec || !frameEl) return;
        const z = BS.state.zoom || 1;
        const startY = e.clientY;
        const origH = sec.offsetHeight;

        const onMove = (ev) => {
          const dy = (ev.clientY - startY) / z;
          const nextH = Math.max(80, Math.round(origH + dy));
          sec.style.minHeight = `${nextH}px`;
          positionSelectionOverlays();
          if (resizeBadgeEl) {
            resizeBadgeEl.textContent = `${nextH}px height`;
            resizeBadgeEl.style.left = `${sec.offsetLeft + sec.offsetWidth / 2 - 48}px`;
            resizeBadgeEl.style.top = `${sec.offsetTop + sec.offsetHeight - 32}px`;
            resizeBadgeEl.hidden = false;
          }
        };

        const onUp = () => {
          document.body.style.userSelect = prevSelect;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (resizeBadgeEl) resizeBadgeEl.hidden = true;
          BS.canvas.syncHTMLFromDOM(true);
          BS.workspace.refreshPanel("inspector");
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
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
    // Double-click any media or placeholder on the page to upload a file directly!
    rootEl.addEventListener("dblclick", (e) => {
      if (BS.state.mode === "preview") return;
      const media = resolveMediaTarget(e.target);
      if (!media) return;
      e.preventDefault();
      e.stopPropagation();
      BS.canvas.openDirectMediaUpload(media);
    });
    rootEl.addEventListener("input", () => {
      if (BS.state.mode === "preview") return;
      clearTimeout(inputDebounce);
      inputDebounce = setTimeout(() => BS.canvas.syncHTMLFromDOM(true), 300);
    });
    rootEl.addEventListener("paste", (e) => {
      if (BS.state.mode === "preview") return;
      if (!e.target.closest("[contenteditable]")) return;
      const items = Array.from(e.clipboardData?.items || []);
      if (items.some((i) => i.type && i.type.startsWith("image/"))) return;
      e.preventDefault();
      document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain"));
    });
  }

  // Direct On-Page Media Toolbar, Inline Adjustments, Focal-Point Pan & Resize Handles
  function bindDirectMediaEditing() {
    if (directMediaInputEl) {
      directMediaInputEl.addEventListener("change", async () => {
        const file = directMediaInputEl.files?.[0];
        const mode = pendingUploadMode;
        const target = pendingUploadTarget;
        const fallbackIdx = pendingInsertIdx;
        pendingUploadTarget = null;
        pendingUploadMode = "replace";
        pendingInsertIdx = -1;
        if (!file) return;
        const asset = await BS.saveUploadedMediaAsset(file);
        if (!asset) return;
        const cleanAlt = asset.name.replace(/\.[^.]+$/, "");
        if (mode === "insert") {
          BS.canvas.insertMediaInsideContainer(target, asset.dataUrl, cleanAlt, asset.kind, fallbackIdx);
          return;
        }
        if (mode === "replace-div" && target) {
          BS.canvas.replaceDivWithMedia(target, asset.dataUrl, cleanAlt, asset.kind);
          return;
        }
        if (mode === "set-bg" && target) {
          BS.canvas.setDivBackgroundImage(target, asset.dataUrl, cleanAlt);
          return;
        }
        const replaceEl = target || activeMediaTarget;
        if (!replaceEl) return;
        BS.canvas.applyMediaUrlToTarget(replaceEl, asset.dataUrl, cleanAlt, asset.kind);
      });
    }

    if (mediaBarEl) {
      mediaBarEl.addEventListener("click", (e) => e.stopPropagation());
      mediaBarEl.addEventListener("pointerdown", (e) => e.stopPropagation());

      mediaBarEl.querySelectorAll("[data-media-act]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const target = activeMediaTarget;
          if (!target) return;
          const act = btn.dataset.mediaAct;

          if (act === "upload") {
            BS.canvas.openDirectMediaUpload(target);
          } else if (act === "library") {
            BS.openImageLibrary((src, alt) => {
              BS.canvas.applyMediaUrlToTarget(target, src, alt, "image");
            });
          } else if (act === "fit") {
            if (target.classList?.contains("bs-compare-layer")) {
              target.style.backgroundSize = target.style.backgroundSize === "contain" ? "cover" : "contain";
            } else {
              target.style.objectFit = target.style.objectFit === "contain" ? "cover" : "contain";
            }
            BS.canvas.syncHTMLFromDOM(true);
            positionSelectionOverlays();
            BS.playSound("click");
          } else if (act === "pan") {
            mediaPanMode = !mediaPanMode;
            btn.setAttribute("aria-pressed", mediaPanMode ? "true" : "false");
            target.classList.toggle("is-panning-media", mediaPanMode);
            BS.toast(mediaPanMode ? "Drag directly on the photo to reposition focal point" : "Focal point locked");
          } else if (act === "adjust") {
            if (!mediaAdjustPopEl) return;
            const willOpen = mediaAdjustPopEl.hidden;
            mediaAdjustPopEl.hidden = !willOpen;
            btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
            if (willOpen) {
              syncMediaAdjustControls(target);
              const barRect = mediaBarEl.getBoundingClientRect();
              mediaAdjustPopEl.classList.toggle("open-up", barRect.bottom + 310 > window.innerHeight && barRect.top > 310);
            }
          } else if (act === "remove") {
            const card = target.closest(".bs-img-card");
            if (card && card.parentElement && card.parentElement.children.length > 1) {
              const sec = card.closest("#canvas-root > [data-sec-id]");
              card.remove();
              BS.canvas.syncHTMLFromDOM(true);
              BS.canvas.selectSection(sec?.dataset?.secId || null, null);
              BS.toast("Removed image card");
              return;
            }
            const box = getMediaBox(target);
            if (box && box.classList?.contains("bs-media-box")) {
              box.innerHTML = BS.placeholderSvg ? BS.placeholderSvg("Click or drop photo") : "";
              BS.canvas.syncHTMLFromDOM(true);
              BS.canvas.selectSection(BS.state.selectedSecId, box);
              BS.toast("Reset media placeholder");
            } else if (target.tagName === "VIDEO") {
              target.removeAttribute("src");
              const s = target.querySelector("source");
              if (s) s.setAttribute("src", "");
              target.load();
              BS.canvas.syncHTMLFromDOM(true);
              BS.toast("Cleared video source");
            } else {
              const sec = target.closest("#canvas-root > [data-sec-id]");
              target.remove();
              BS.canvas.syncHTMLFromDOM(true);
              BS.canvas.selectSection(sec?.dataset?.secId || null, null);
              BS.toast("Removed media");
            }
          }
        });
      });
    }

    // Inline Media Adjust Popover Controls (smooth live sliders + aspect ratio + alt)
    function syncMediaAdjustControls(target) {
      if (!mediaAdjustPopEl || !target) return;
      const box = getMediaBox(target);
      const csBox = window.getComputedStyle(box);
      const zoomMatch = (target.style.transform || "").match(/scale\(([\d.]+)\)/);
      const zoomPct = zoomMatch ? Math.round(parseFloat(zoomMatch[1]) * 100) : 100;
      const radPx = parseInt(box.style.borderRadius || csBox.borderRadius, 10) || 0;
      const brightMatch = (target.style.filter || "").match(/brightness\(([\d.]+)%?\)/);
      const contMatch = (target.style.filter || "").match(/contrast\(([\d.]+)%?\)/);
      const brightPct = brightMatch ? Math.round(parseFloat(brightMatch[1]) <= 3 ? parseFloat(brightMatch[1]) * 100 : parseFloat(brightMatch[1])) : 100;
      const contPct = contMatch ? Math.round(parseFloat(contMatch[1]) <= 3 ? parseFloat(contMatch[1]) * 100 : parseFloat(contMatch[1])) : 100;
      const curRatio = (box.style.aspectRatio || "").replace(/\s+/g, "");

      const zInp = document.getElementById("ma-zoom");
      const rInp = document.getElementById("ma-radius");
      const bInp = document.getElementById("ma-bright");
      const cInp = document.getElementById("ma-contrast");
      const altInp = document.getElementById("ma-alt");
      if (zInp) { zInp.value = String(zoomPct); document.getElementById("ma-zoom-val").textContent = `${zoomPct}%`; }
      if (rInp) { rInp.value = String(radPx); document.getElementById("ma-radius-val").textContent = `${radPx}px`; }
      if (bInp) { bInp.value = String(brightPct); document.getElementById("ma-bright-val").textContent = `${brightPct}%`; }
      if (cInp) { cInp.value = String(contPct); document.getElementById("ma-contrast-val").textContent = `${contPct}%`; }
      if (altInp) altInp.value = target.getAttribute("alt") || "";
      mediaAdjustPopEl.querySelectorAll("[data-media-ratio]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.mediaRatio === curRatio || (!curRatio && b.dataset.mediaRatio === "16/9" && box.classList?.contains("bs-media-box")));
      });
    }

    if (mediaAdjustPopEl) {
      const applyFilter = () => {
        const target = activeMediaTarget;
        if (!target) return;
        const b = Number(document.getElementById("ma-bright")?.value || 100);
        const c = Number(document.getElementById("ma-contrast")?.value || 100);
        document.getElementById("ma-bright-val").textContent = `${b}%`;
        document.getElementById("ma-contrast-val").textContent = `${c}%`;
        target.style.filter = (b === 100 && c === 100) ? "" : `brightness(${b}%) contrast(${c}%)`;
      };

      document.getElementById("ma-zoom")?.addEventListener("input", (e) => {
        const target = activeMediaTarget;
        if (!target) return;
        const pct = Number(e.target.value);
        document.getElementById("ma-zoom-val").textContent = `${pct}%`;
        target.style.transform = pct === 100 ? "" : `scale(${(pct / 100).toFixed(2)})`;
      });
      document.getElementById("ma-zoom")?.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));

      document.getElementById("ma-radius")?.addEventListener("input", (e) => {
        const target = activeMediaTarget;
        if (!target) return;
        const px = Number(e.target.value);
        document.getElementById("ma-radius-val").textContent = `${px}px`;
        getMediaBox(target).style.borderRadius = `${px}px`;
      });
      document.getElementById("ma-radius")?.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));

      document.getElementById("ma-bright")?.addEventListener("input", applyFilter);
      document.getElementById("ma-bright")?.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));
      document.getElementById("ma-contrast")?.addEventListener("input", applyFilter);
      document.getElementById("ma-contrast")?.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));

      document.getElementById("ma-alt")?.addEventListener("change", (e) => {
        if (activeMediaTarget && activeMediaTarget.tagName === "IMG") {
          activeMediaTarget.setAttribute("alt", e.target.value.trim());
          BS.canvas.syncHTMLFromDOM(true);
        }
      });

      mediaAdjustPopEl.querySelectorAll("[data-media-ratio]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = activeMediaTarget;
          if (!target) return;
          const box = getMediaBox(target);
          const ratio = btn.dataset.mediaRatio;
          box.style.height = "";
          box.style.aspectRatio = ratio;
          mediaAdjustPopEl.querySelectorAll("[data-media-ratio]").forEach((b) => b.classList.toggle("is-active", b === btn));
          BS.canvas.syncHTMLFromDOM(true);
          positionSelectionOverlays();
        });
      });

      document.getElementById("ma-reset-btn")?.addEventListener("click", () => {
        const target = activeMediaTarget;
        if (!target) return;
        const box = getMediaBox(target);
        target.style.transform = "";
        target.style.filter = "";
        target.style.objectPosition = "";
        target.style.objectFit = "";
        box.style.borderRadius = "";
        box.style.aspectRatio = "";
        box.style.width = "";
        box.style.height = "";
        syncMediaAdjustControls(target);
        BS.canvas.syncHTMLFromDOM(true);
        positionSelectionOverlays();
        BS.toast("Reset media adjustments");
      });

      document.getElementById("ma-done-btn")?.addEventListener("click", () => {
        mediaAdjustPopEl.hidden = true;
        document.getElementById("btn-media-adjust")?.setAttribute("aria-expanded", "false");
      });
    }

    // Direct Focal-Point Drag-to-Pan on Photo
    rootEl?.addEventListener("pointerdown", (e) => {
      if (!mediaPanMode || !activeMediaTarget) return;
      if (e.target !== activeMediaTarget && !activeMediaTarget.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const target = activeMediaTarget;
      const isBg = target.classList?.contains("bs-compare-layer");
      const curPos = (isBg ? target.style.backgroundPosition : target.style.objectPosition) || "50% 50%";
      const parts = curPos.split(/\s+/);
      let startPx = parseFloat(parts[0]); if (isNaN(startPx)) startPx = 50;
      let startPy = parseFloat(parts[1]); if (isNaN(startPy)) startPy = 50;
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = target.getBoundingClientRect();

      const onMove = (ev) => {
        const dx = ((ev.clientX - startX) / Math.max(40, rect.width)) * 100;
        const dy = ((ev.clientY - startY) / Math.max(40, rect.height)) * 100;
        const nx = Math.max(0, Math.min(100, Math.round(startPx - dx)));
        const ny = Math.max(0, Math.min(100, Math.round(startPy - dy)));
        if (isBg) target.style.backgroundPosition = `${nx}% ${ny}%`;
        else target.style.objectPosition = `${nx}% ${ny}%`;
        if (resizeBadgeEl && frameEl) {
          const fr = frameEl.getBoundingClientRect();
          const z = BS.state.zoom || 1;
          resizeBadgeEl.textContent = `Focal ${nx}% · ${ny}%`;
          resizeBadgeEl.style.left = `${Math.max(8, Math.round((rect.left - fr.left) / z + 10))}px`;
          resizeBadgeEl.style.top = `${Math.max(8, Math.round((rect.top - fr.top) / z + 10))}px`;
          resizeBadgeEl.hidden = false;
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (resizeBadgeEl) resizeBadgeEl.hidden = true;
        BS.canvas.syncHTMLFromDOM(true);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });

    // Direct On-Element Media Resize Handles (Width, Height, Corner)
    function bindMediaResize(handleEl, mode) {
      if (!handleEl) return;
      handleEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const target = activeMediaTarget;
        if (!target || !frameEl) return;
        const box = getMediaBox(target);
        const z = BS.state.zoom || 1;
        const startX = e.clientX;
        const startY = e.clientY;
        const origW = box.offsetWidth;
        const origH = box.offsetHeight;
        const parentW = box.parentElement ? box.parentElement.clientWidth : frameEl.offsetWidth;
        const prevSelect = document.body.style.userSelect;
        document.body.style.userSelect = "none";

        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / z;
          const dy = (ev.clientY - startY) / z;
          let nextW = origW;
          let nextH = origH;

          if (mode === "right" || mode === "corner") {
            nextW = Math.max(120, Math.min(parentW || 1280, Math.round(origW + dx)));
            box.style.width = `${nextW}px`;
            box.style.maxWidth = "100%";
          }
          if (mode === "bottom" || mode === "corner") {
            nextH = Math.max(80, Math.round(origH + dy));
            box.style.aspectRatio = "auto";
            box.style.height = `${nextH}px`;
          }
          positionSelectionOverlays();
          if (resizeBadgeEl) {
            const fr = frameEl.getBoundingClientRect();
            const br = box.getBoundingClientRect();
            resizeBadgeEl.textContent = `${Math.round(br.width / z)} × ${Math.round(br.height / z)} px`;
            resizeBadgeEl.style.left = `${Math.max(8, Math.round((br.right - fr.left) / z - 96))}px`;
            resizeBadgeEl.style.top = `${Math.max(8, Math.round((br.bottom - fr.top) / z - 30))}px`;
            resizeBadgeEl.hidden = false;
          }
        };

        const onUp = () => {
          document.body.style.userSelect = prevSelect;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (resizeBadgeEl) resizeBadgeEl.hidden = true;
          BS.canvas.syncHTMLFromDOM(true);
          BS.workspace.refreshPanel("inspector");
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }

    bindMediaResize(mediaResizeRightEl, "right");
    bindMediaResize(mediaResizeBottomEl, "bottom");
    bindMediaResize(mediaResizeCornerEl, "corner");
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

    selBarEl.querySelectorAll("[data-sec-span]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (BS.state.selectedSecId) BS.canvas.setSectionSpan(BS.state.selectedSecId, Number(btn.dataset.secSpan));
      });
    });

    const dragHandle = document.getElementById("sec-drag-handle");
    if (dragHandle) {
      dragHandle.addEventListener("dragstart", (e) => {
        const id = BS.state.selectedSecId;
        if (!id) { e.preventDefault(); return; }
        draggingSectionId = id;
        getSection(id)?.classList.add("is-dragging-sec");
        e.dataTransfer.setData("application/x-bestudio-layer", id);
        e.dataTransfer.effectAllowed = "move";
      });
      dragHandle.addEventListener("dragend", () => {
        if (draggingSectionId) getSection(draggingSectionId)?.classList.remove("is-dragging-sec");
        draggingSectionId = null;
        if (dropIndEl) dropIndEl.hidden = true;
        if (sideIndEl) sideIndEl.hidden = true;
      });
    }
  }

  // Hover-Safe Custom Right-Click Context Menu with Instant Search & 260ms Grace Timer
  function bindGlobalContextMenu() {
    if (!ctxMenuEl) return;
    const addWrap = document.getElementById("ctx-add-wrap");
    const addTrigger = document.getElementById("ctx-add-trigger");
    const addSubmenu = document.getElementById("ctx-add-submenu");
    const searchInp = document.getElementById("ctx-search-input");
    const searchRes = document.getElementById("ctx-search-results");
    const defaultBody = document.getElementById("ctx-default-body");
    const openCmdBtn = document.getElementById("ctx-open-cmd");
    let ctxInsertIdx = -1;
    let subHideTimer = null;
    let searchActiveIdx = 0;
    let currentSearchMatches = [];

    function closeCtxMenu() {
      ctxMenuEl.hidden = true;
      if (addSubmenu) addSubmenu.hidden = true;
      if (searchInp) searchInp.value = "";
      if (searchRes) { searchRes.hidden = true; searchRes.innerHTML = ""; }
      if (defaultBody) defaultBody.hidden = false;
    }

    function buildCtxSearchPool() {
      const hasSec = !!BS.state.selectedSecId;
      const pool = [];
      if (ctxMediaTarget) {
        pool.push({
          title: "Upload / replace media",
          cat: "Media",
          tags: "image photo video swap upload",
          icon: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M8 10.5V3M4.75 6L8 2.75 11.25 6M2.75 12.75h10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
          run: () => BS.canvas.openDirectMediaUpload(ctxMediaTarget)
        });
        pool.push({
          title: "Choose from Image Library",
          cat: "Media",
          tags: "image photo gallery library swap",
          icon: BS.BLOCK_ICONS.figure,
          run: () => {
            const target = ctxMediaTarget;
            BS.openImageLibrary((src, alt) => BS.canvas.applyMediaUrlToTarget(target, src, alt, "image"));
          }
        });
      }
      if (ctxDivTarget) {
        pool.push({
          title: "Replace area with image",
          cat: "Replace",
          tags: "div box area replace image photo upload swap",
          icon: BS.BLOCK_ICONS.figure,
          run: () => BS.canvas.openReplaceDivUpload(ctxDivTarget, false)
        });
        pool.push({
          title: "Replace area from library",
          cat: "Replace",
          tags: "div box area replace image photo gallery library swap",
          icon: BS.BLOCK_ICONS["image-cards"],
          run: () => {
            const divEl = ctxDivTarget;
            BS.openImageLibrary((src, alt) => BS.canvas.replaceDivWithMedia(divEl, src, alt, "image"));
          }
        });
        pool.push({
          title: "Set area background image",
          cat: "Style",
          tags: "div background image photo cover wallpaper upload",
          icon: BS.BLOCK_ICONS.figure,
          run: () => BS.canvas.openReplaceDivUpload(ctxDivTarget, true)
        });
      }
      pool.push({
        title: "Add image here (upload)",
        cat: "Insert",
        tags: "image photo picture upload insert section",
        icon: BS.BLOCK_ICONS.figure,
        run: () => BS.canvas.openInsertMediaUpload(ctxContainerTarget, "image/*,.svg", ctxInsertIdx)
      });
      pool.push({
        title: "Add image from library",
        cat: "Insert",
        tags: "image photo gallery library insert",
        icon: BS.BLOCK_ICONS["image-cards"],
        run: () => {
          const container = ctxContainerTarget;
          const idx = ctxInsertIdx;
          BS.openImageLibrary((src, alt) => BS.canvas.insertMediaInsideContainer(container, src, alt, "image", idx));
        }
      });
      pool.push({
        title: "Add video here (upload)",
        cat: "Insert",
        tags: "video mp4 webm upload media insert",
        icon: BS.BLOCK_ICONS.video,
        run: () => BS.canvas.openInsertMediaUpload(ctxContainerTarget, "video/*,.mp4,.webm", ctxInsertIdx)
      });
      if (hasSec) {
        const id = BS.state.selectedSecId;
        pool.push(
          { title: "Duplicate section", cat: "Section", tags: "copy clone", icon: BS.BLOCK_ICONS.container, run: () => BS.canvas.duplicateSection(id) },
          { title: "Copy section", cat: "Section", tags: "clipboard", icon: BS.BLOCK_ICONS.container, run: () => BS.canvas.copySelectedSection() },
          { title: "Move up", cat: "Section", tags: "reorder", icon: BS.BLOCK_ICONS.divider, run: () => BS.canvas.moveSection(id, -1) },
          { title: "Move down", cat: "Section", tags: "reorder", icon: BS.BLOCK_ICONS.divider, run: () => BS.canvas.moveSection(id, 1) },
          { title: "Edit HTML", cat: "Code", tags: "source markup", icon: BS.BLOCK_ICONS["code-block"], run: () => BS.workspace.openPanel("code") },
          { title: "Hide / show section", cat: "Section", tags: "visibility toggle", icon: BS.BLOCK_ICONS.container, run: () => { const sec = getSection(id); if (sec) { sec.style.display = sec.style.display === "none" ? "" : "none"; BS.canvas.syncHTMLFromDOM(true); } } },
          { title: "Delete section", cat: "Section", tags: "remove trash", icon: BS.BLOCK_ICONS.divider, run: () => BS.canvas.deleteSection(id) }
        );
      }
      if (BS.state.copiedSectionHTML) {
        pool.push({ title: "Paste below", cat: "Section", tags: "clipboard", icon: BS.BLOCK_ICONS.container, run: () => BS.canvas.pasteSectionBelow() });
      }
      pool.push({ title: "Master theme", cat: "Theme", tags: "color palette font", icon: BS.BLOCK_ICONS["svg-block"], run: () => BS.app.openMasterThemeModal() });

      BS.TOOL_CATEGORIES.forEach((cat) => {
        cat.items.forEach((item) => {
          pool.push({
            title: item.name,
            cat: cat.short || cat.name,
            tags: `${item.tags || ""} ${item.desc || ""} ${cat.name}`,
            icon: BS.BLOCK_ICONS[item.id] || BS.BLOCK_ICONS.container,
            run: () => BS.canvas.insertBlock(item.id, ctxInsertIdx)
          });
        });
      });
      return pool;
    }

    function renderCtxSearch(query) {
      if (!searchRes || !defaultBody) return;
      const q = String(query || "").trim().toLowerCase();
      if (!q) {
        searchRes.hidden = true;
        searchRes.innerHTML = "";
        defaultBody.hidden = false;
        currentSearchMatches = [];
        return;
      }
      defaultBody.hidden = true;
      if (addSubmenu) addSubmenu.hidden = true;
      const pool = buildCtxSearchPool();
      currentSearchMatches = pool
        .filter((it) => it.title.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q) || (it.tags || "").toLowerCase().includes(q))
        .slice(0, 14);
      searchActiveIdx = 0;
      searchRes.innerHTML = "";
      if (currentSearchMatches.length === 0) {
        searchRes.innerHTML = `<div class="ctx-sub-cat" style="padding:10px 8px;">No matches for "${BS.esc(query)}"</div>`;
        searchRes.hidden = false;
        return;
      }
      currentSearchMatches.forEach((item, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "menu-item menu-item-icon" + (idx === searchActiveIdx ? " is-active" : "");
        b.setAttribute("role", "option");
        b.innerHTML = `${item.icon}<span class="menu-item-title">${BS.esc(item.title)}</span><span class="ctx-result-cat">${BS.esc(item.cat)}</span>`;
        b.addEventListener("mouseenter", () => {
          searchActiveIdx = idx;
          searchRes.querySelectorAll(".menu-item").forEach((el, i) => el.classList.toggle("is-active", i === idx));
        });
        b.addEventListener("click", (ev) => {
          ev.stopPropagation();
          closeCtxMenu();
          item.run();
        });
        searchRes.appendChild(b);
      });
      searchRes.hidden = false;
    }

    if (searchInp) {
      searchInp.addEventListener("click", (e) => e.stopPropagation());
      searchInp.addEventListener("input", () => renderCtxSearch(searchInp.value));
      searchInp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && currentSearchMatches.length) {
          e.preventDefault();
          searchActiveIdx = (searchActiveIdx + 1) % currentSearchMatches.length;
          searchRes.querySelectorAll(".menu-item").forEach((el, i) => el.classList.toggle("is-active", i === searchActiveIdx));
        } else if (e.key === "ArrowUp" && currentSearchMatches.length) {
          e.preventDefault();
          searchActiveIdx = (searchActiveIdx - 1 + currentSearchMatches.length) % currentSearchMatches.length;
          searchRes.querySelectorAll(".menu-item").forEach((el, i) => el.classList.toggle("is-active", i === searchActiveIdx));
        } else if (e.key === "Enter" && currentSearchMatches.length) {
          e.preventDefault();
          const chosen = currentSearchMatches[searchActiveIdx];
          if (chosen) { closeCtxMenu(); chosen.run(); }
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeCtxMenu();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          closeCtxMenu();
          BS.audit.openCommandPalette();
        }
      });
    }

    openCmdBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      closeCtxMenu();
      BS.audit.openCommandPalette();
    });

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
      const openSub = () => {
        clearTimeout(subHideTimer);
        if (addSubmenu.hidden) {
          buildAddSubmenu();
          const rect = ctxMenuEl.getBoundingClientRect();
          addSubmenu.classList.toggle("open-left", rect.right + 245 > window.innerWidth);
          addSubmenu.hidden = false;
        }
      };
      const scheduleCloseSub = () => {
        clearTimeout(subHideTimer);
        subHideTimer = setTimeout(() => { addSubmenu.hidden = true; }, 260);
      };

      addWrap.addEventListener("mouseenter", openSub);
      addWrap.addEventListener("pointerenter", openSub);
      addSubmenu.addEventListener("mouseenter", () => clearTimeout(subHideTimer));
      addWrap.addEventListener("mouseleave", scheduleCloseSub);
      addSubmenu.addEventListener("mouseleave", scheduleCloseSub);
      addTrigger?.addEventListener("click", (e) => {
        e.stopPropagation();
        clearTimeout(subHideTimer);
        if (addSubmenu.hidden) openSub(); else addSubmenu.hidden = true;
      });
    }

    function resolveInsertContainer(el) {
      if (!el || !rootEl || !rootEl.contains(el)) return null;
      const card = el.closest(".bs-card, .bs-img-card-body, .bs-frame");
      if (card && rootEl.contains(card)) return card;
      const splitCol = el.closest(".bs-split > div, .bs-cols-adjustable > div, .bs-bento-grid > div, .bs-grid-2 > div, .bs-grid-3 > div");
      if (splitCol && rootEl.contains(splitCol)) return splitCol;
      const sec = el.closest("#canvas-root > [data-sec-id]");
      if (!sec) return null;
      return sec.querySelector(":scope > .bs-inner") || sec;
    }

    function resolveClickedDiv(el) {
      if (!el || !rootEl || !rootEl.contains(el)) return null;
      const box = el.closest("div, article, figure");
      if (box && box !== rootEl && rootEl.contains(box)) return box;
      const sec = el.closest("#canvas-root > [data-sec-id]");
      return sec || null;
    }

    document.addEventListener("contextmenu", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      e.preventDefault();
      if (BS.state.mode === "preview") return;

      const sec = e.target.closest("#canvas-root > [data-sec-id]");
      const sections = rootEl ? Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]")) : [];
      ctxMediaTarget = resolveMediaTarget(e.target);
      ctxContainerTarget = resolveInsertContainer(e.target);
      ctxDivTarget = resolveClickedDiv(e.target);
      const ctxMediaGroup = document.getElementById("ctx-media-group");
      if (ctxMediaGroup) ctxMediaGroup.hidden = !ctxMediaTarget;
      const ctxInsertGroup = document.getElementById("ctx-insert-media-group");
      if (ctxInsertGroup) ctxInsertGroup.hidden = false;
      ["ctx-replace-div-upload", "ctx-replace-div-library", "ctx-set-bg-upload"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.hidden = !ctxDivTarget;
      });
      if (sec) { BS.canvas.selectSection(sec.dataset.secId, e.target); ctxInsertIdx = sections.indexOf(sec) + 1; }
      else ctxInsertIdx = sections.length;

      const hasSec = !!BS.state.selectedSecId;
      ctxMenuEl.querySelectorAll("[data-ctx]").forEach((btn) => {
        const act = btn.dataset.ctx;
        if (act === "media-upload" || act === "media-library") btn.disabled = !ctxMediaTarget;
        else if (act === "replace-div-upload" || act === "replace-div-library" || act === "set-bg-upload") btn.disabled = !ctxDivTarget;
        else if (act === "insert-image-upload" || act === "insert-image-library" || act === "insert-video-upload") btn.disabled = false;
        else if (act === "paste") btn.disabled = !BS.state.copiedSectionHTML;
        else if (act === "master-theme") btn.disabled = false;
        else btn.disabled = !hasSec;
      });

      const x = Math.min(window.innerWidth - 260, Math.max(8, e.clientX));
      const y = Math.min(window.innerHeight - 520, Math.max(54, e.clientY));
      ctxMenuEl.style.left = `${x}px`;
      ctxMenuEl.style.top = `${y}px`;
      if (addSubmenu) addSubmenu.hidden = true;
      if (searchInp) searchInp.value = "";
      if (searchRes) { searchRes.hidden = true; searchRes.innerHTML = ""; }
      if (defaultBody) defaultBody.hidden = false;
      ctxMenuEl.hidden = false;
      requestAnimationFrame(() => searchInp?.focus());
    });

    document.addEventListener("click", (e) => {
      if (ctxMenuEl && !ctxMenuEl.hidden && !ctxMenuEl.contains(e.target)) {
        closeCtxMenu();
      }
    });

    ctxMenuEl.querySelectorAll("[data-ctx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = BS.state.selectedSecId;
        const act = btn.dataset.ctx;
        closeCtxMenu();
        if (act === "media-upload" && ctxMediaTarget) { BS.canvas.openDirectMediaUpload(ctxMediaTarget); return; }
        if (act === "media-library" && ctxMediaTarget) {
          const target = ctxMediaTarget;
          BS.openImageLibrary((src, alt) => BS.canvas.applyMediaUrlToTarget(target, src, alt, "image"));
          return;
        }
        if (act === "replace-div-upload" && ctxDivTarget) {
          BS.canvas.openReplaceDivUpload(ctxDivTarget, false);
          return;
        }
        if (act === "replace-div-library" && ctxDivTarget) {
          const divEl = ctxDivTarget;
          BS.openImageLibrary((src, alt) => BS.canvas.replaceDivWithMedia(divEl, src, alt, "image"));
          return;
        }
        if (act === "set-bg-upload" && ctxDivTarget) {
          BS.canvas.openReplaceDivUpload(ctxDivTarget, true);
          return;
        }
        if (act === "insert-image-upload") {
          BS.canvas.openInsertMediaUpload(ctxContainerTarget, "image/*,.svg", ctxInsertIdx);
          return;
        }
        if (act === "insert-video-upload") {
          BS.canvas.openInsertMediaUpload(ctxContainerTarget, "video/*,.mp4,.webm", ctxInsertIdx);
          return;
        }
        if (act === "insert-image-library") {
          const container = ctxContainerTarget;
          const idx = ctxInsertIdx;
          BS.openImageLibrary((src, alt) => BS.canvas.insertMediaInsideContainer(container, src, alt, "image", idx));
          return;
        }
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

  // Sandbox Drag-and-Drop (Supports BOTH Above/Below AND Left/Right Side-by-Side Row Placement!)
  function bindDragAndDrop() {
    if (!rootEl || !dropIndEl) return;
    let dropPlan = { mode: "vertical", index: -1, targetSec: null, side: "right" };

    rootEl.addEventListener("dragstart", (e) => {
      if (BS.state.mode === "preview" || mediaPanMode) { e.preventDefault(); return; }
      const active = document.activeElement;
      if (active && active.isContentEditable && active.contains(e.target)) { e.preventDefault(); return; }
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
      if (sideIndEl) sideIndEl.hidden = true;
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

      // Detect hover inside a specific section for side-by-side placement (left/right 20% edges)
      const hoveredSec = e.target.closest("#canvas-root > [data-sec-id]");
      if (hoveredSec && hoveredSec.dataset.secId !== draggingSectionId && !hoveredSec.classList.contains("bs-nav") && !hoveredSec.classList.contains("bs-footer")) {
        const r = hoveredSec.getBoundingClientRect();
        const relX = (e.clientX - r.left) / Math.max(1, r.width);
        const relY = (e.clientY - r.top) / Math.max(1, r.height);
        if (relY > 0.18 && relY < 0.82 && (relX < 0.22 || relX > 0.78)) {
          const side = relX < 0.22 ? "left" : "right";
          const idx = sections.indexOf(hoveredSec);
          dropPlan = { mode: "side", index: side === "left" ? idx : idx + 1, targetSec: hoveredSec, side };
          dropIndEl.hidden = true;
          if (sideIndEl) {
            const xPos = side === "left" ? hoveredSec.offsetLeft + 4 : hoveredSec.offsetLeft + hoveredSec.offsetWidth - 7;
            sideIndEl.style.left = `${xPos}px`;
            sideIndEl.style.top = `${hoveredSec.offsetTop + 8}px`;
            sideIndEl.style.height = `${Math.max(48, hoveredSec.offsetHeight - 16)}px`;
            const curSpan = Number(hoveredSec.getAttribute("data-col-span")) || 12;
            const nextCols = curSpan <= 6 ? "3 in row (4 cols)" : "2 in row (6 cols)";
            if (sideLabelEl) sideLabelEl.textContent = `Place ${side} · ${nextCols}`;
            sideIndEl.hidden = false;
          }
          return;
        }
      }

      if (sideIndEl) sideIndEl.hidden = true;
      let insertIdx = sections.length;
      let yPos = rootEl.offsetHeight - 6;
      let labelText = "Place at bottom";

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (e.clientY < mid) {
          insertIdx = i;
          yPos = (rect.top - rootRect.top) / z;
          labelText = `Place above ${sections[i].dataset.secLabel || "section"}`;
          break;
        }
      }
      dropPlan = { mode: "vertical", index: insertIdx, targetSec: null, side: null };
      dropIndEl.style.top = `${Math.max(4, yPos)}px`;
      if (dropLabelEl) dropLabelEl.textContent = labelText;
      dropIndEl.hidden = false;
    });

    rootEl.addEventListener("dragleave", (e) => {
      if (!rootEl.contains(e.relatedTarget)) {
        dropIndEl.hidden = true;
        if (sideIndEl) sideIndEl.hidden = true;
      }
    });

    rootEl.addEventListener("drop", (e) => {
      const blockId = e.dataTransfer.getData("application/x-bestudio-block");
      const layerSecId = e.dataTransfer.getData("application/x-bestudio-layer") || draggingSectionId;
      dropIndEl.hidden = true;
      if (sideIndEl) sideIndEl.hidden = true;

      let targetSpan = 12;
      if (dropPlan.mode === "side" && dropPlan.targetSec) {
        const curTargetSpan = Number(dropPlan.targetSec.getAttribute("data-col-span")) || 12;
        targetSpan = curTargetSpan <= 6 ? 4 : 6;
        dropPlan.targetSec.setAttribute("data-col-span", String(targetSpan));
      }

      if (blockId) {
        e.preventDefault();
        BS.canvas.insertBlock(blockId, dropPlan.index, targetSpan);
      } else if (layerSecId) {
        e.preventDefault();
        const moving = getSection(layerSecId);
        const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
        if (!moving) return;
        moving.classList.remove("is-dragging-sec");
        if (dropPlan.mode === "side") moving.setAttribute("data-col-span", String(targetSpan));
        const target = sections[dropPlan.index];
        if (target && target !== moving) rootEl.insertBefore(moving, target);
        else if (!target) rootEl.appendChild(moving);
        draggingSectionId = null;
        BS.canvas.syncHTMLFromDOM(true);
        BS.canvas.selectSection(moving.dataset.secId);
        BS.playSound("snap");
        BS.toast(dropPlan.mode === "side" ? `Placed side-by-side (${targetSpan}/12 cols)` : `Moved ${moving.dataset.secLabel || "section"}`);
      }
    });
  }

  // Precision Targeted Drag-and-Drop File Upload (Drop ON a photo/video to replace it, or BETWEEN sections to insert!)
  function bindUniversalFileDrop() {
    const pane = document.getElementById("stage-canvas-pane");
    const overlay = document.getElementById("file-drop-overlay");
    if (!pane || !overlay) return;
    let fileDropPlan = { mode: "gutter", mediaTarget: null, insertIdx: -1 };

    function clearFileDropVisuals() {
      overlay.hidden = true;
      if (mediaDropHiEl) mediaDropHiEl.hidden = true;
      if (dropIndEl) dropIndEl.hidden = true;
    }

    pane.addEventListener("dragover", (e) => {
      const types = Array.from(e.dataTransfer?.types || []);
      if (!types.includes("Files")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";

      // Hit-test exact element under cursor inside the live page
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const mediaTarget = resolveMediaTarget(hit);

      if (mediaTarget && frameEl) {
        overlay.hidden = true;
        if (dropIndEl) dropIndEl.hidden = true;
        fileDropPlan = { mode: "replace", mediaTarget, insertIdx: -1 };
        if (mediaDropHiEl) {
          const box = getMediaBox(mediaTarget);
          const fr = frameEl.getBoundingClientRect();
          const br = box.getBoundingClientRect();
          const z = BS.state.zoom || 1;
          mediaDropHiEl.style.left = `${Math.round((br.left - fr.left) / z)}px`;
          mediaDropHiEl.style.top = `${Math.round((br.top - fr.top) / z)}px`;
          mediaDropHiEl.style.width = `${Math.round(br.width / z)}px`;
          mediaDropHiEl.style.height = `${Math.round(br.height / z)}px`;
          if (mediaDropPillEl) {
            mediaDropPillEl.textContent = mediaTarget.tagName === "VIDEO" ? "Drop to replace video" : "Drop to replace photo";
          }
          mediaDropHiEl.hidden = false;
        }
        return;
      }

      if (rootEl && hit && rootEl.contains(hit)) {
        overlay.hidden = true;
        if (mediaDropHiEl) mediaDropHiEl.hidden = true;
        const sections = Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]"));
        const rootRect = rootEl.getBoundingClientRect();
        const z = BS.state.zoom || 1;
        let insertIdx = sections.length;
        let yPos = rootEl.offsetHeight - 6;
        let labelText = "Drop media at bottom";
        for (let i = 0; i < sections.length; i++) {
          const rect = sections[i].getBoundingClientRect();
          if (e.clientY < rect.top + rect.height / 2) {
            insertIdx = i;
            yPos = (rect.top - rootRect.top) / z;
            labelText = `Drop media above ${sections[i].dataset.secLabel || "section"}`;
            break;
          }
        }
        fileDropPlan = { mode: "insert", mediaTarget: null, insertIdx };
        if (dropIndEl) {
          dropIndEl.style.top = `${Math.max(4, yPos)}px`;
          if (dropLabelEl) dropLabelEl.textContent = labelText;
          dropIndEl.hidden = false;
        }
        return;
      }

      if (mediaDropHiEl) mediaDropHiEl.hidden = true;
      if (dropIndEl) dropIndEl.hidden = true;
      fileDropPlan = { mode: "gutter", mediaTarget: null, insertIdx: -1 };
      overlay.hidden = false;
    });

    pane.addEventListener("dragleave", (e) => {
      if (!pane.contains(e.relatedTarget)) clearFileDropVisuals();
    });

    pane.addEventListener("drop", async (e) => {
      const files = Array.from(e.dataTransfer?.files || []);
      const plan = { ...fileDropPlan };
      clearFileDropVisuals();
      if (files.length === 0) return;
      e.preventDefault();

      // Case 1: Dropped directly onto an existing photo, placeholder, or video -> replace in place!
      if (plan.mode === "replace" && plan.mediaTarget) {
        const first = files[0];
        const firstAsset = await BS.saveUploadedMediaAsset(first);
        if (firstAsset && ["image", "video", "audio"].includes(firstAsset.kind)) {
          BS.canvas.applyMediaUrlToTarget(plan.mediaTarget, firstAsset.dataUrl, firstAsset.name.replace(/\.[^.]+$/, ""), firstAsset.kind);
          // Bonus: if extra photos were dropped onto an Image Cards grid, append new cards automatically!
          const cardsGrid = plan.mediaTarget.closest(".bs-image-cards");
          if (cardsGrid && files.length > 1) {
            for (let i = 1; i < files.length; i++) {
              const extra = await BS.saveUploadedMediaAsset(files[i]);
              if (extra && extra.kind === "image") {
                const title = extra.name.replace(/\.[^.]+$/, "");
                const card = document.createElement("article");
                card.className = "bs-img-card";
                card.innerHTML = `<div class="bs-img-card-media"><img src="${extra.dataUrl}" alt="${BS.esc(title)}"></div><div class="bs-img-card-body"><h3 style="margin:2px 0;" contenteditable="true">${BS.esc(title)}</h3><p style="font-size:14px;" contenteditable="true">Click or drop a photo to replace.</p></div>`;
                cardsGrid.appendChild(card);
              }
            }
            BS.canvas.syncHTMLFromDOM(true);
            BS.toast(`Added ${files.length - 1} more photo card${files.length > 2 ? "s" : ""}`);
          }
          return;
        }
      }

      // Case 2: Multiple photos dropped together on canvas -> create a clean responsive Image Cards grid at drop spot!
      const imageFiles = files.filter((f) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(f.name) || (f.type && f.type.startsWith("image/")));
      if (imageFiles.length > 1 && imageFiles.length === files.length) {
        const cardsHtml = [];
        for (const f of imageFiles) {
          const asset = await BS.saveUploadedMediaAsset(f);
          if (!asset) continue;
          const title = asset.name.replace(/\.[^.]+$/, "");
          cardsHtml.push(`<article class="bs-img-card"><div class="bs-img-card-media"><img src="${asset.dataUrl}" alt="${BS.esc(title)}"></div><div class="bs-img-card-body"><h3 style="margin:2px 0;" contenteditable="true">${BS.esc(title)}</h3></div></article>`);
        }
        if (cardsHtml.length) {
          BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="image-cards" data-sec-label="Uploaded gallery" data-col-span="12"><div class="bs-inner"><div class="bs-image-cards">${cardsHtml.join("")}</div></div></section>`, plan.insertIdx);
          BS.toast(`Inserted ${cardsHtml.length} photos as responsive grid`);
          return;
        }
      }

      // Case 3: Single file (or mixed files) dropped at exact section index or gutter
      for (const file of files) await BS.ingestDroppedFile(file, true, plan.insertIdx);
    });
  }

  // Direct Clipboard Image Paste (Ctrl+V) anywhere on the page!
  function bindClipboardMediaPaste() {
    document.addEventListener("paste", async (e) => {
      if (BS.state.mode !== "edit") return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find((i) => i.type && i.type.startsWith("image/"));
      if (!imgItem) return;
      const file = imgItem.getAsFile();
      if (!file) return;
      e.preventDefault();
      const namedFile = new File([file], `pasted-image-${Date.now().toString().slice(-4)}.png`, { type: file.type || "image/png" });
      const asset = await BS.saveUploadedMediaAsset(namedFile);
      if (!asset) return;
      if (activeMediaTarget && rootEl?.contains(activeMediaTarget)) {
        BS.canvas.applyMediaUrlToTarget(activeMediaTarget, asset.dataUrl, "Pasted image", "image");
      } else {
        const sections = rootEl ? Array.from(rootEl.querySelectorAll(":scope > [data-sec-id]")) : [];
        const curSec = getSection(BS.state.selectedSecId);
        const idx = curSec ? sections.indexOf(curSec) + 1 : -1;
        BS.insertAssetToCanvas(asset, idx);
        BS.toast("Pasted image directly onto page");
      }
    });
  }

  BS.saveUploadedMediaAsset = async function (file) {
    if (!file) return null;
    const name = file.name || `upload-${Date.now()}`;
    const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : (file.type?.split("/")[1] || "bin");
    const dataUrl = await readAsDataUrl(file);
    let kind = "file";
    if (["png", "jpg", "jpeg", "webp", "avif", "gif", "svg"].includes(ext) || file.type?.startsWith("image/")) kind = "image";
    else if (["woff2", "ttf", "otf", "woff"].includes(ext)) kind = "font";
    else if (["mp4", "webm", "mov", "ogv"].includes(ext) || file.type?.startsWith("video/")) kind = "video";
    else if (["mp3", "wav", "ogg", "m4a"].includes(ext) || file.type?.startsWith("audio/")) kind = "audio";

    const asset = {
      id: BS.uid("asset"), name, ext, kind, size: file.size || 0, dataUrl,
      fontFamily: kind === "font" ? name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "") : undefined,
      addedAt: Date.now()
    };
    BS.state.assets.unshift(asset);
    await BS.vfs.put("assets", asset);
    BS.emit("assets:change", BS.state.assets);
    return asset;
  };

  BS.ingestDroppedFile = async function (file, insertToCanvas = false, insertIdx = -1) {
    const name = file.name;
    const ext = name.split(".").pop().toLowerCase();
    if (["html", "htm"].includes(ext)) { openHtmlDropChoice(name, await file.text()); return; }
    if (ext === "md") {
      const compiled = compileSimpleMarkdown(await file.text());
      BS.canvas.insertRawHTML(`<article class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="markdown" data-sec-label="${BS.esc(name)}" data-col-span="12"><div class="bs-inner bs-essay">${compiled}</div></article>`, insertIdx);
      BS.toast(`Compiled ${name} into editorial section`);
      return;
    }
    const asset = await BS.saveUploadedMediaAsset(file);
    if (!asset) return;
    if (asset.kind === "font") { BS.canvas.applyTokensAndStyles(); BS.toast(`Registered font "${asset.fontFamily}"`); return; }
    if (insertToCanvas) BS.insertAssetToCanvas(asset, insertIdx);
    else BS.toast(`Added ${name} to Assets`);
  };

  BS.insertAssetToCanvas = function (asset, insertIdx = -1) {
    if (asset.kind === "image") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="figure" data-sec-label="${BS.esc(asset.name)}" data-col-span="12"><div class="bs-inner w-900"><figure style="margin:0;"><div class="bs-media-box"><img src="${asset.dataUrl}" alt="${BS.esc(asset.name.replace(/\.[^.]+$/, ""))}"></div><figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">${BS.esc(asset.name)}</figcaption></figure></div></section>`, insertIdx);
    } else if (asset.kind === "video") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="video" data-sec-label="${BS.esc(asset.name)}" data-col-span="12"><div class="bs-inner w-900"><video controls playsinline style="width:100%;border-radius:var(--c-radius);" src="${asset.dataUrl}"></video></div></section>`, insertIdx);
    } else if (asset.kind === "audio") {
      BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="audio" data-sec-label="${BS.esc(asset.name)}" data-col-span="12"><div class="bs-inner w-680"><div class="bs-card"><p style="margin-bottom:10px;" contenteditable="true">${BS.esc(asset.name)}</p><audio controls style="width:100%;" src="${asset.dataUrl}"></audio></div></div></section>`, insertIdx);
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

  function hydrateBeUIPills(scope) {
    const base = scope || rootEl;
    if (!base) return;
    const shells = base.matches?.('[data-beui="tabs"]')
      ? [base]
      : Array.from(base.querySelectorAll('[data-beui="tabs"]'));
    shells.forEach((shell) => {
      const pill = shell.querySelector(".beui-tabs-pill");
      const active = shell.querySelector(".beui-tab-btn.is-active");
      if (pill && active) {
        pill.style.width = `${active.offsetWidth}px`;
        pill.style.transform = `translateX(${active.offsetLeft - 4}px)`;
      }
    });
  }

  function bindInteractiveRuntime() {
    if (!rootEl) return;
    rootEl.addEventListener("click", (e) => {
      // Multi-page navigation in Preview mode
      if (BS.state.mode === "preview") {
        const link = e.target.closest("a");
        if (link) {
          const slug = link.getAttribute("data-page-link") || link.getAttribute("href") || "";
          if (slug && BS.pages?.switchBySlug(slug)) { e.preventDefault(); return; }
        }
      }

      // beUI Animated Tabs
      const beuiTab = e.target.closest("[data-beui-tab]");
      if (beuiTab) {
        const shell = beuiTab.closest('[data-beui="tabs"]');
        if (shell) {
          const key = beuiTab.dataset.beuiTab;
          shell.querySelectorAll("[data-beui-tab]").forEach((b) => {
            const on = b === beuiTab;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          shell.querySelectorAll("[data-beui-panel]").forEach((p) => { p.hidden = p.dataset.beuiPanel !== key; });
          hydrateBeUIPills(shell);
          BS.playSound("click");
          return;
        }
      }

      // beUI Dynamic Island
      const islandSet = e.target.closest("[data-island-set]");
      if (islandSet) {
        const island = islandSet.closest('[data-beui="island"]')?.querySelector(".beui-island");
        if (island) island.setAttribute("data-island-state", islandSet.dataset.islandSet);
        BS.playSound("snap"); return;
      }
      if (e.target.closest("[data-island-toast]")) {
        const stack = e.target.closest('[data-beui="island"]')?.querySelector(".beui-toast-stack");
        if (stack) {
          const t = document.createElement("div");
          t.className = "beui-mini-toast";
          t.textContent = `Notification · ${new Date().toLocaleTimeString()}`;
          stack.prepend(t);
          while (stack.children.length > 3) stack.lastElementChild.remove();
        }
        BS.playSound("pop"); return;
      }

      // beUI Flip Card
      const flipWrap = e.target.closest('[data-beui="flip"]');
      if (flipWrap && !e.target.closest("[contenteditable]:focus")) {
        flipWrap.classList.toggle("is-flipped");
        BS.playSound("click");
      }

      // beUI Card Stack Deck
      const deck = e.target.closest('[data-beui="deck"]');
      if (deck && !e.target.closest("[contenteditable]:focus")) {
        const cards = Array.from(deck.querySelectorAll(".beui-deck-card"));
        cards.forEach((c) => {
          const idx = Number(c.getAttribute("data-deck-idx")) || 0;
          c.setAttribute("data-deck-idx", String((idx + cards.length - 1) % cards.length));
        });
        BS.playSound("snap");
      }

      // beUI Swap Button & Stepper
      const swapBtn = e.target.closest("[data-beui-swap]");
      if (swapBtn) {
        const orig = swapBtn.dataset.origText || swapBtn.textContent;
        swapBtn.dataset.origText = orig;
        swapBtn.textContent = swapBtn.dataset.beuiSwap;
        setTimeout(() => { swapBtn.textContent = orig; }, 1400);
        BS.playSound("click"); return;
      }
      const stepInit = e.target.closest("[data-step-init]");
      if (stepInit) {
        const wrap = stepInit.closest("[data-beui-stepper]");
        stepInit.hidden = true;
        wrap.querySelector(".beui-stepper-live").hidden = false;
        wrap.querySelector("[data-step-val]").textContent = "1";
        BS.playSound("snap"); return;
      }
      const stepOp = e.target.closest("[data-step-delta]");
      if (stepOp) {
        const wrap = stepOp.closest("[data-beui-stepper]");
        const valEl = wrap.querySelector("[data-step-val]");
        const next = (Number(valEl.textContent) || 1) + Number(stepOp.dataset.stepDelta);
        if (next <= 0) {
          wrap.querySelector(".beui-stepper-live").hidden = true;
          wrap.querySelector("[data-step-init]").hidden = false;
        } else valEl.textContent = String(next);
        BS.playSound("click"); return;
      }

      // beUI Modal & Drawer
      const openOv = e.target.closest("[data-open-beui]");
      if (openOv) {
        const ov = openOv.closest('[data-beui="overlays"]')?.querySelector(`[data-beui-overlay="${openOv.dataset.openBeui}"]`);
        if (ov) ov.hidden = false;
        BS.playSound("snap"); return;
      }
      if (e.target.closest("[data-close-beui]") || e.target.classList.contains("beui-overlay-backdrop")) {
        const ov = e.target.closest(".beui-overlay-backdrop");
        if (ov) ov.hidden = true;
        BS.playSound("click"); return;
      }

      // beUI AI Chat Approval
      const approveBtn = e.target.closest("[data-chat-approve]");
      if (approveBtn) {
        const box = approveBtn.closest(".beui-approval");
        if (box) box.innerHTML = `<span class="mono-nums" style="font-size:12px;">Status: ${BS.esc(approveBtn.dataset.chatApprove)}</span>`;
        BS.playSound("snap"); return;
      }

      // beUI Auth Mode Switch
      const authBtn = e.target.closest("[data-auth-mode]");
      if (authBtn) {
        const card = authBtn.closest('[data-beui="auth"]');
        const isUp = authBtn.dataset.authMode === "signup";
        card.querySelectorAll("[data-auth-mode]").forEach((b) => b.classList.toggle("is-active", b === authBtn));
        const nameRow = card.querySelector("[data-auth-name]");
        const subBtn = card.querySelector("[data-auth-submit]");
        if (nameRow) nameRow.hidden = !isUp;
        if (subBtn) subBtn.textContent = isUp ? "Create free account" : "Continue to workspace";
        BS.playSound("click"); return;
      }

      // beUI Micro-Interactions
      const likeBtn = e.target.closest("[data-micro-like]");
      if (likeBtn) {
        const on = likeBtn.classList.toggle("is-on");
        const base = Number(likeBtn.dataset.microLike) || 0;
        const cnt = likeBtn.querySelector("[data-like-count]");
        if (cnt) cnt.textContent = String(on ? base + 1 : base);
        BS.playSound("pop"); return;
      }
      const togBtn = e.target.closest("[data-micro-toggle]");
      if (togBtn) {
        const orig = togBtn.dataset.origLbl || togBtn.textContent;
        togBtn.dataset.origLbl = orig;
        const on = togBtn.classList.toggle("is-on");
        togBtn.textContent = on ? togBtn.dataset.microToggle : orig;
        BS.playSound("click"); return;
      }
      const starBtn = e.target.closest("[data-star]");
      if (starBtn) {
        const val = Number(starBtn.dataset.star);
        starBtn.closest(".beui-stars")?.querySelectorAll("[data-star]").forEach((s) => s.classList.toggle("is-on", Number(s.dataset.star) <= val));
        BS.playSound("click"); return;
      }

      // beUI Expandable Action Bar & Wallet
      const expItem = e.target.closest("[data-exp-item]");
      if (expItem) {
        expItem.closest(".beui-expand-bar")?.querySelectorAll("[data-exp-item]").forEach((i) => i.classList.toggle("is-open", i === expItem));
        BS.playSound("click"); return;
      }
      const wallet = e.target.closest('[data-beui="wallet"]');
      if (wallet && !e.target.closest("[contenteditable]:focus")) {
        wallet.classList.toggle("is-fanned");
        BS.playSound("snap"); return;
      }

      // beUI Mines Tile Reveal
      const mineTile = e.target.closest(".beui-mine-tile");
      if (mineTile) {
        const card = mineTile.closest('[data-beui="mines"]');
        if (mineTile.classList.contains("is-safe") || mineTile.classList.contains("is-boom")) return;
        const idx = Number(mineTile.dataset.tile);
        const bombSet = (card.dataset.bombs || "3,11").split(",").map(Number);
        if (bombSet.includes(idx)) {
          mineTile.classList.add("is-boom");
          mineTile.textContent = "×";
        } else {
          mineTile.classList.add("is-safe");
          mineTile.textContent = "◆";
          const safeCnt = card.querySelectorAll(".beui-mine-tile.is-safe").length;
          const sc = card.querySelector("[data-mines-score]");
          if (sc) sc.textContent = `Safe: ${safeCnt}`;
        }
        BS.playSound("click"); return;
      }
      if (e.target.closest("[data-mines-reset]")) {
        const card = e.target.closest('[data-beui="mines"]');
        const b1 = Math.floor(Math.random() * 16);
        let b2 = Math.floor(Math.random() * 16);
        if (b2 === b1) b2 = (b1 + 5) % 16;
        card.dataset.bombs = `${b1},${b2}`;
        card.querySelectorAll(".beui-mine-tile").forEach((t) => { t.classList.remove("is-safe", "is-boom"); t.textContent = ""; });
        const sc = card.querySelector("[data-mines-score]");
        if (sc) sc.textContent = "Safe: 0";
        BS.playSound("snap"); return;
      }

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
      if (e.target.classList.contains("beui-cmd-input")) {
        const q = e.target.value.trim().toLowerCase();
        const rows = e.target.closest('[data-beui="cmd"]')?.querySelectorAll(".beui-cmd-row") || [];
        let first = true;
        rows.forEach((r) => {
          const match = !q || (r.dataset.cmdText || r.textContent).toLowerCase().includes(q);
          r.hidden = !match;
          r.classList.toggle("is-active", match && first);
          if (match) first = false;
        });
      }
    });
    rootEl.addEventListener("change", (e) => {
      const upWrap = e.target.closest('[data-beui="upload"]');
      if (upWrap && e.target.type === "file") {
        const list = upWrap.querySelector(".beui-upload-list");
        Array.from(e.target.files || []).forEach((f) => {
          const item = document.createElement("div");
          item.className = "beui-upload-item";
          item.innerHTML = `<span>${BS.esc(f.name)}</span><span class="mono-nums" style="font-size:12px;color:var(--c-text-muted);">${Math.max(1, Math.round(f.size / 1024))} KB · Uploaded</span>`;
          list?.prepend(item);
        });
      }
    });
    rootEl.addEventListener("submit", (e) => {
      const chatForm = e.target.closest(".beui-chat-form");
      if (chatForm) {
        e.preventDefault();
        const inp = chatForm.querySelector(".beui-chat-input");
        const txt = inp?.value.trim();
        if (!txt) return;
        const log = chatForm.closest('[data-beui="chat"]')?.querySelector(".beui-chat-log");
        if (log) {
          const u = document.createElement("div"); u.className = "beui-msg is-user"; u.textContent = txt; log.appendChild(u);
          const a = document.createElement("div"); a.className = "beui-msg is-agent"; a.textContent = `Acknowledged "${txt}". Ready to compose on canvas.`; log.appendChild(a);
        }
        inp.value = "";
        BS.playSound("snap"); return;
      }
      const authForm = e.target.closest(".beui-auth-form");
      if (authForm) {
        e.preventDefault();
        const st = authForm.querySelector(".beui-auth-status");
        if (st) st.hidden = false;
        BS.playSound("save"); return;
      }
      const form = e.target.closest('[data-interactive="form"]');
      if (!form) return;
      e.preventDefault();
      const status = form.querySelector(".bs-form-status");
      if (status) status.hidden = false;
      BS.playSound("save");
    });
    rootEl.addEventListener("pointermove", (e) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tilt = e.target.closest('[data-beui="tilt"]');
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const rx = (((e.clientY - r.top) / r.height) - 0.5) * -10;
        const ry = (((e.clientX - r.left) / r.width) - 0.5) * 10;
        tilt.style.transform = `perspective(700px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      }
      const mag = e.target.closest("[data-magnetic]");
      if (!mag) return;
      const strength = Math.min(0.35, Math.max(0.05, parseFloat(mag.dataset.magnetic) || 0.2));
      const rect = mag.getBoundingClientRect();
      mag.style.transform = `translate3d(${((e.clientX - (rect.left + rect.width / 2)) * strength).toFixed(1)}px, ${((e.clientY - (rect.top + rect.height / 2)) * strength).toFixed(1)}px, 0)`;
    });
    rootEl.addEventListener("pointerout", (e) => {
      const mag = e.target.closest("[data-magnetic]"); if (mag) mag.style.transform = "";
      const tilt = e.target.closest('[data-beui="tilt"]'); if (tilt && !tilt.contains(e.relatedTarget)) tilt.style.transform = "";
    });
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
