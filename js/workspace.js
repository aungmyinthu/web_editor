/* ==========================================================================
   beStudio Pro: Dockable, Collapsible & Resizable Workspace Engine
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  const LAYOUT_KEY = "bs_workspace_layout_v2";

  BS.PANEL_DEFS = [
    { id: "tools", title: "Components", short: "Tools", defaultDock: "left" },
    { id: "layers", title: "Layers", short: "Layers", defaultDock: "left" },
    { id: "assets", title: "Assets", short: "Assets", defaultDock: "left" },
    { id: "tokens", title: "Master theme", short: "Theme", defaultDock: "left" },
    { id: "inspector", title: "Design", short: "Design", defaultDock: "right" },
    { id: "code", title: "Code", short: "Code", defaultDock: "right" },
    { id: "motion", title: "Motion", short: "Motion", defaultDock: "right" },
    { id: "format", title: "Type", short: "Type", defaultDock: "right" },
    { id: "versions", title: "Versions", short: "Hist", defaultDock: "right" },
    { id: "extensions", title: "Extensions", short: "Ext", defaultDock: "right" }
  ];

  const panelRenderers = new Map();
  let zCounter = 65;

  function defaultLayout() {
    return {
      leftWidth: 280,
      rightWidth: 312,
      leftCollapsed: false,
      rightCollapsed: false,
      activeLeft: "tools",
      activeRight: "inspector",
      panels: {
        tools: { state: "left" },
        layers: { state: "left" },
        assets: { state: "left" },
        tokens: { state: "left" },
        inspector: { state: "right" },
        code: { state: "right" },
        motion: { state: "right" },
        format: { state: "right" },
        versions: { state: "right" },
        extensions: { state: "right" }
      }
    };
  }

  function loadLayout() {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (!raw) return defaultLayout();
      const parsed = JSON.parse(raw);
      const def = defaultLayout();
      return {
        ...def,
        ...parsed,
        panels: { ...def.panels, ...(parsed.panels || {}) }
      };
    } catch (_) {
      return defaultLayout();
    }
  }

  let layout = loadLayout();
  let mobileActivePanel = null;

  function saveLayout() {
    try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout)); } catch (_) {}
  }

  BS.workspace = {
    registerPanel(id, renderFn) {
      panelRenderers.set(id, renderFn);
    },

    getLayout() {
      return layout;
    },

    init() {
      applyDockWidths();
      bindDockHeaderActions("left");
      bindDockHeaderActions("right");
      bindDockDragToUndock("left");
      bindDockDragToUndock("right");
      bindDockResizers();
      bindMobileSheet();
      this.render();
    },

    resetLayout() {
      layout = defaultLayout();
      BS.state.focusCanvas = false;
      document.getElementById("app")?.classList.remove("is-focus-canvas");
      const exitPill = document.getElementById("btn-exit-focus");
      if (exitPill) exitPill.hidden = true;
      saveLayout();
      applyDockWidths();
      this.render();
      BS.emit("workspace:resized");
      BS.playSound("snap");
      BS.toast("Workspace layout reset");
    },

    toggleDockCollapsed(side) {
      if (side === "left") layout.leftCollapsed = !layout.leftCollapsed;
      else layout.rightCollapsed = !layout.rightCollapsed;
      saveLayout();
      this.render();
      BS.emit("workspace:resized");
      BS.playSound("click");
    },

    openPanel(id) {
      const p = layout.panels[id];
      if (!p) return;
      if (window.innerWidth <= 900) {
        openMobileSheet(id);
        return;
      }
      if (p.state === "closed") {
        const def = BS.PANEL_DEFS.find((d) => d.id === id);
        p.state = def ? def.defaultDock : "right";
      }
      if (p.state === "left") {
        layout.leftCollapsed = false;
        layout.activeLeft = id;
      }
      if (p.state === "right") {
        layout.rightCollapsed = false;
        layout.activeRight = id;
      }
      if (p.state === "float") p.z = ++zCounter;
      saveLayout();
      this.render();
    },

    togglePanel(id) {
      const p = layout.panels[id];
      if (!p) return;
      if (window.innerWidth <= 900) {
        if (mobileActivePanel === id) closeMobileSheet();
        else openMobileSheet(id);
        return;
      }
      const isVisible =
        p.state === "float" ||
        (p.state === "left" && !layout.leftCollapsed && layout.activeLeft === id) ||
        (p.state === "right" && !layout.rightCollapsed && layout.activeRight === id);

      if (isVisible) this.closePanel(id);
      else this.openPanel(id);
    },

    closePanel(id) {
      const p = layout.panels[id];
      if (!p) return;
      p.state = "closed";
      fixActiveTabs();
      saveLayout();
      this.render();
      BS.emit("workspace:resized");
    },

    dockPanel(id, side) {
      const p = layout.panels[id];
      if (!p) return;
      p.state = side;
      if (side === "left") {
        layout.leftCollapsed = false;
        layout.activeLeft = id;
      }
      if (side === "right") {
        layout.rightCollapsed = false;
        layout.activeRight = id;
      }
      fixActiveTabs();
      saveLayout();
      this.render();
      BS.emit("workspace:resized");
      BS.playSound("snap");
    },

    undockPanel(id, x, y) {
      const p = layout.panels[id];
      if (!p) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      p.state = "float";
      p.w = p.w || 330;
      p.h = p.h || 480;
      p.x = typeof x === "number" ? Math.max(16, Math.min(vw - p.w - 16, x)) : Math.round((vw - p.w) / 2);
      p.y = typeof y === "number" ? Math.max(58, Math.min(vh - 120, y)) : 84;
      p.z = ++zCounter;
      fixActiveTabs();
      saveLayout();
      this.render();
      BS.emit("workspace:resized");
      BS.playSound("snap");
    },

    refreshPanel(id) {
      const p = layout.panels[id];
      if (!p) return;
      if (window.innerWidth <= 900 && mobileActivePanel === id) {
        renderPanelInto(id, document.getElementById("mobile-sheet-body"));
        return;
      }
      if (p.state === "left" && !layout.leftCollapsed && layout.activeLeft === id) {
        renderPanelInto(id, document.getElementById("dock-left-content"));
      } else if (p.state === "right" && !layout.rightCollapsed && layout.activeRight === id) {
        renderPanelInto(id, document.getElementById("dock-right-content"));
      } else if (p.state === "float") {
        const body = document.querySelector(`.floating-window[data-panel-id="${id}"] .floating-body`);
        if (body) renderPanelInto(id, body);
      }
    },

    refreshAllVisible() {
      if (layout.activeLeft && !layout.leftCollapsed) this.refreshPanel(layout.activeLeft);
      if (layout.activeRight && !layout.rightCollapsed) this.refreshPanel(layout.activeRight);
      BS.PANEL_DEFS.forEach((d) => {
        if (layout.panels[d.id]?.state === "float") this.refreshPanel(d.id);
      });
      if (mobileActivePanel) this.refreshPanel(mobileActivePanel);
    },

    render() {
      fixActiveTabs();
      renderDock("left");
      renderDock("right");
      renderFloatingWindows();
      renderDockPill();
      syncSidebarToggleButtons();
    }
  };

  function panelsIn(side) {
    return BS.PANEL_DEFS.filter((d) => layout.panels[d.id]?.state === side);
  }

  function fixActiveTabs() {
    const leftPanels = panelsIn("left");
    if (!leftPanels.some((d) => d.id === layout.activeLeft)) layout.activeLeft = leftPanels[0]?.id || null;
    const rightPanels = panelsIn("right");
    if (!rightPanels.some((d) => d.id === layout.activeRight)) layout.activeRight = rightPanels[0]?.id || null;
  }

  function syncSidebarToggleButtons() {
    const btnL = document.getElementById("btn-toggle-left");
    const btnR = document.getElementById("btn-toggle-right");
    const leftOpen = !layout.leftCollapsed && panelsIn("left").length > 0 && !BS.state.focusCanvas;
    const rightOpen = !layout.rightCollapsed && panelsIn("right").length > 0 && !BS.state.focusCanvas;
    if (btnL) btnL.setAttribute("aria-pressed", leftOpen ? "true" : "false");
    if (btnR) btnR.setAttribute("aria-pressed", rightOpen ? "true" : "false");
  }

  function renderPanelInto(id, container) {
    if (!container) return;
    const fn = panelRenderers.get(id);
    if (fn) fn(container);
    else container.innerHTML = `<p class="panel-muted">Panel ready.</p>`;
  }

  function renderDock(side) {
    const dock = document.getElementById(`dock-${side}`);
    const tabsEl = document.getElementById(`dock-${side}-tabs`);
    const titleEl = document.getElementById(`dock-${side}-title`);
    const contentEl = document.getElementById(`dock-${side}-content`);
    if (!dock || !tabsEl || !contentEl) return;

    const list = panelsIn(side);
    const collapsed = side === "left" ? layout.leftCollapsed : layout.rightCollapsed;
    dock.classList.toggle("is-empty", list.length === 0);
    dock.classList.toggle("is-collapsed", !!collapsed);
    if (list.length === 0 || collapsed) return;

    const activeId = side === "left" ? layout.activeLeft : layout.activeRight;
    tabsEl.innerHTML = "";
    list.forEach((def) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-tab" + (def.id === activeId ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", def.id === activeId ? "true" : "false");
      btn.textContent = def.short;
      btn.addEventListener("click", () => {
        if (side === "left") layout.activeLeft = def.id;
        else layout.activeRight = def.id;
        saveLayout();
        BS.workspace.render();
        BS.playSound("click");
      });
      tabsEl.appendChild(btn);
    });

    const activeDef = BS.PANEL_DEFS.find((d) => d.id === activeId);
    if (titleEl && activeDef) titleEl.textContent = activeDef.title;
    renderPanelInto(activeId, contentEl);
  }

  function renderFloatingWindows() {
    const layer = document.getElementById("floating-windows-layer");
    if (!layer) return;
    layer.innerHTML = "";

    panelsIn("float").forEach((def) => {
      const st = layout.panels[def.id];
      const win = document.createElement("section");
      win.className = "floating-window";
      win.dataset.panelId = def.id;
      win.style.left = `${st.x || 120}px`;
      win.style.top = `${st.y || 80}px`;
      win.style.width = `${st.w || 330}px`;
      win.style.height = `${st.h || 480}px`;
      win.style.zIndex = String(st.z || ++zCounter);
      win.setAttribute("aria-label", `${def.title} floating panel`);

      win.innerHTML = `
        <div class="floating-header">
          <span class="dock-title">${BS.esc(def.title)}</span>
          <div class="dock-actions">
            <button type="button" class="icon-btn icon-btn-xs" data-fl-act="left" aria-label="Dock left" title="Dock left">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.25"/><path d="M6 3v10" stroke="currentColor" stroke-width="1.25"/></svg>
            </button>
            <button type="button" class="icon-btn icon-btn-xs" data-fl-act="right" aria-label="Dock right" title="Dock right">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.25"/><path d="M10 3v10" stroke="currentColor" stroke-width="1.25"/></svg>
            </button>
            <button type="button" class="icon-btn icon-btn-xs" data-fl-act="close" aria-label="Close panel" title="Close">
              <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
        <div class="floating-body"></div>
        <div class="floating-resize-handle" aria-hidden="true"></div>
      `;

      win.addEventListener("pointerdown", () => {
        st.z = ++zCounter;
        win.style.zIndex = String(st.z);
      });

      win.querySelector('[data-fl-act="left"]').addEventListener("click", () => BS.workspace.dockPanel(def.id, "left"));
      win.querySelector('[data-fl-act="right"]').addEventListener("click", () => BS.workspace.dockPanel(def.id, "right"));
      win.querySelector('[data-fl-act="close"]').addEventListener("click", () => BS.workspace.closePanel(def.id));

      const header = win.querySelector(".floating-header");
      header.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        e.preventDefault();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = st.x || 120;
        const origY = st.y || 80;
        const snapLeft = document.getElementById("snap-zone-left");
        const snapRight = document.getElementById("snap-zone-right");
        let snapTarget = null;

        function onMove(ev) {
          const nx = Math.max(8, Math.min(window.innerWidth - 120, origX + (ev.clientX - startX)));
          const ny = Math.max(54, Math.min(window.innerHeight - 64, origY + (ev.clientY - startY)));
          st.x = nx;
          st.y = ny;
          win.style.left = `${nx}px`;
          win.style.top = `${ny}px`;

          if (ev.clientX < 90) {
            snapTarget = "left";
            if (snapLeft) snapLeft.hidden = false;
            if (snapRight) snapRight.hidden = true;
          } else if (ev.clientX > window.innerWidth - 90) {
            snapTarget = "right";
            if (snapRight) snapRight.hidden = false;
            if (snapLeft) snapLeft.hidden = true;
          } else {
            snapTarget = null;
            if (snapLeft) snapLeft.hidden = true;
            if (snapRight) snapRight.hidden = true;
          }
        }

        function onUp() {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (snapLeft) snapLeft.hidden = true;
          if (snapRight) snapRight.hidden = true;
          if (snapTarget) BS.workspace.dockPanel(def.id, snapTarget);
          else saveLayout();
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });

      const resizer = win.querySelector(".floating-resize-handle");
      resizer.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const origW = st.w || 330;
        const origH = st.h || 480;

        function onMove(ev) {
          st.w = Math.max(280, Math.min(720, origW + (ev.clientX - startX)));
          st.h = Math.max(240, Math.min(window.innerHeight - 90, origH + (ev.clientY - startY)));
          win.style.width = `${st.w}px`;
          win.style.height = `${st.h}px`;
        }

        function onUp() {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          saveLayout();
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });

      layer.appendChild(win);
      renderPanelInto(def.id, win.querySelector(".floating-body"));
    });
  }

  function renderDockPill() {
    const pill = document.getElementById("floating-dock-pill");
    if (!pill) return;
    pill.innerHTML = "";
    const pillPanels = ["tools", "layers", "inspector", "code", "motion", "format", "tokens", "versions", "extensions"];
    pillPanels.forEach((id) => {
      const def = BS.PANEL_DEFS.find((d) => d.id === id);
      if (!def) return;
      const p = layout.panels[id];
      const isOpen =
        (window.innerWidth <= 900 && mobileActivePanel === id) ||
        (window.innerWidth > 900 && (
          p.state === "float" ||
          (p.state === "left" && !layout.leftCollapsed && layout.activeLeft === id) ||
          (p.state === "right" && !layout.rightCollapsed && layout.activeRight === id)
        ));
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-pill-btn" + (isOpen ? " is-open" : "");
      btn.innerHTML = `<span class="dock-pill-dot" aria-hidden="true"></span><span>${BS.esc(def.short)}</span>`;
      btn.addEventListener("click", () => {
        BS.workspace.togglePanel(id);
        BS.playSound("click");
      });
      pill.appendChild(btn);
    });
  }

  function bindDockHeaderActions(side) {
    const header = document.getElementById(`dock-${side}-header`);
    if (!header) return;
    header.querySelectorAll("[data-dock-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const activeId = side === "left" ? layout.activeLeft : layout.activeRight;
        if (!activeId) return;
        const act = btn.dataset.dockAction;
        if (act === "move-right") BS.workspace.dockPanel(activeId, "right");
        if (act === "move-left") BS.workspace.dockPanel(activeId, "left");
        if (act === "undock") BS.workspace.undockPanel(activeId);
        if (act === "close") BS.workspace.closePanel(activeId);
      });
    });
  }

  function bindDockDragToUndock(side) {
    const header = document.getElementById(`dock-${side}-header`);
    if (!header) return;
    header.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const activeId = side === "left" ? layout.activeLeft : layout.activeRight;
      if (!activeId) return;
      const startX = e.clientX;
      const startY = e.clientY;
      function onMove(ev) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          BS.workspace.undockPanel(activeId, ev.clientX - 150, ev.clientY - 18);
        }
      }
      function onUp() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  function applyDockWidths() {
    document.documentElement.style.setProperty("--dock-left-w", `${layout.leftWidth || 280}px`);
    document.documentElement.style.setProperty("--dock-right-w", `${layout.rightWidth || 312}px`);
  }

  function bindDockResizers() {
    const leftR = document.getElementById("resizer-left");
    const rightR = document.getElementById("resizer-right");
    if (leftR) {
      leftR.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const startX = e.clientX;
        const orig = layout.leftWidth || 280;
        function onMove(ev) {
          layout.leftWidth = Math.max(230, Math.min(420, orig + (ev.clientX - startX)));
          applyDockWidths();
          BS.emit("workspace:resized");
        }
        function onUp() {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          saveLayout();
        }
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }
    if (rightR) {
      rightR.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const startX = e.clientX;
        const orig = layout.rightWidth || 312;
        function onMove(ev) {
          layout.rightWidth = Math.max(250, Math.min(440, orig - (ev.clientX - startX)));
          applyDockWidths();
          BS.emit("workspace:resized");
        }
        function onUp() {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          saveLayout();
        }
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }
  }

  function bindMobileSheet() {
    document.getElementById("mobile-sheet-close")?.addEventListener("click", closeMobileSheet);
    document.getElementById("mobile-sheet-backdrop")?.addEventListener("click", closeMobileSheet);
  }

  function openMobileSheet(id) {
    mobileActivePanel = id;
    const def = BS.PANEL_DEFS.find((d) => d.id === id);
    const sheet = document.getElementById("mobile-sheet");
    const backdrop = document.getElementById("mobile-sheet-backdrop");
    const title = document.getElementById("mobile-sheet-title");
    const body = document.getElementById("mobile-sheet-body");
    if (!sheet || !body) return;
    if (title && def) title.textContent = def.title;
    renderPanelInto(id, body);
    sheet.hidden = false;
    if (backdrop) backdrop.hidden = false;
    renderDockPill();
  }

  function closeMobileSheet() {
    mobileActivePanel = null;
    const sheet = document.getElementById("mobile-sheet");
    const backdrop = document.getElementById("mobile-sheet-backdrop");
    if (sheet) sheet.hidden = true;
    if (backdrop) backdrop.hidden = true;
    renderDockPill();
  }
})();
