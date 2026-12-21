/* ==========================================================================
   beStudio Pro: Application Bootstrap, App Settings Modal, Master Theme Modal,
   Dedicated Dark/Light Toggle & Global Shortcuts
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  BS.app = {
    async init() {
      applyEditorSettings();

      BS.canvas.init();
      BS.formatting.init();
      BS.codeEditor.init();
      BS.panels.init();
      BS.audit.init();

      await loadPersistedWorkspace();
      BS.workspace.init();

      BS.canvas.renderProject();
      BS.canvas.setViewport(1280);
      BS.canvas.fitToScreen();
      BS.pushHistory("initial");

      syncTopBarUI();
      renderPageTabs();
      bindTopBarControls();
      bindGlobalEvents();
      bindFileInputs();
    },

    toggleFullPageView() {
      BS.state.fullPageView = !BS.state.fullPageView;
      const app = document.getElementById("app");
      const btn = document.getElementById("btn-fullpage-view");
      const lbl = document.getElementById("fullpage-view-lbl");
      if (app) app.classList.toggle("is-fullpage-view", BS.state.fullPageView);
      if (btn) {
        btn.classList.toggle("is-active", BS.state.fullPageView);
        btn.setAttribute("aria-pressed", BS.state.fullPageView ? "true" : "false");
      }
      if (lbl) lbl.textContent = BS.state.fullPageView ? "Exit full page" : "Full page";
      if (!BS.state.fullPageView) requestAnimationFrame(() => BS.canvas.fitToScreen());
      else BS.emit("workspace:resized");
      BS.playSound("click");
    },

    setMode(mode) {
      BS.state.mode = mode;
      const shell = document.getElementById("app");
      const splitPane = document.getElementById("stage-code-pane");
      const root = document.getElementById("canvas-root");

      if (shell) {
        shell.classList.toggle("mode-preview", mode === "preview");
        shell.classList.toggle("mode-code", mode === "code");
      }

      document.querySelectorAll("#mode-switcher [data-mode]").forEach((btn) => {
        const active = btn.dataset.mode === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (splitPane) {
        splitPane.hidden = mode !== "code";
        if (mode === "code") BS.codeEditor.mount(splitPane);
      }

      if (root) {
        const frame = document.getElementById("canvas-frame");
        if (frame) frame.classList.toggle("is-preview", mode === "preview");
        if (mode === "preview") {
          root.querySelectorAll("[contenteditable]").forEach((n) => { n.dataset.wasEditable = "1"; n.removeAttribute("contenteditable"); });
          ["canvas-selection-bar", "canvas-el-tag", "floating-format-bar", "canvas-media-bar", "media-adjust-popover", "media-resize-right", "media-resize-bottom", "media-resize-corner", "sec-resize-right", "sec-resize-bottom"].forEach((id) => {
            document.getElementById(id)?.setAttribute("hidden", "");
          });
          BS.canvas.setZoom(1);
          if (BS.state.project.customJS && BS.state.project.customJS.trim()) {
            try { new Function(BS.state.project.customJS)(); } catch (e) { BS.toast(`Preview JS error: ${e.message}`); }
          }
        } else {
          root.querySelectorAll("[data-was-editable]").forEach((n) => { n.setAttribute("contenteditable", "true"); n.removeAttribute("data-was-editable"); });
          BS.canvas.selectSection(BS.state.selectedSecId);
        }
      }
      BS.playSound("click");
    },

    toggleFocusCanvas() {
      BS.state.focusCanvas = !BS.state.focusCanvas;
      document.getElementById("app")?.classList.toggle("is-focus-canvas", BS.state.focusCanvas);
      const exitPill = document.getElementById("btn-exit-focus");
      if (exitPill) exitPill.hidden = !BS.state.focusCanvas;
      BS.workspace.render();
      BS.emit("workspace:resized");
      BS.playSound("click");
      BS.toast(BS.state.focusCanvas ? "Focus canvas mode enabled" : "Focus canvas mode off");
    },

    openPreviewTab() {
      const blob = new Blob([BS.exportStandaloneHTML()], { type: "text/html;charset=utf-8" });
      window.open(URL.createObjectURL(blob), "_blank", "noopener");
      BS.toast("Opened live preview in new tab");
    },

    toggleEditorTheme() {
      const next = BS.state.editorTheme === "dark" ? "light" : "dark";
      BS.state.editorTheme = next;
      localStorage.setItem("bs_editor_theme", next);
      applyEditorSettings();
      syncTopBarUI();
      BS.playSound("click");
      BS.toast(`Editor mode: ${next}`);
    },

    setEditorFont(fontName) {
      const clean = String(fontName || "Inter").trim();
      if (!clean) return;
      if (!["Inter", "Plus Jakarta Sans", "JetBrains Mono", "system-ui"].includes(clean)) {
        BS.loadGoogleFont(clean, false);
      }
      BS.state.editorFont = clean;
      localStorage.setItem("bs_editor_font", clean);
      applyEditorSettings();
      BS.toast(`Editor UI font: ${clean}`);
    },

    toggleCanvasTheme() {
      const next = BS.state.project.canvasTheme === "dark" ? "light" : "dark";
      const targetLook = BS.LOOKS.find((l) => l.id === (next === "dark" ? "monochrome-dark" : "paper-light")) || BS.LOOKS[0];
      BS.state.project.canvasTheme = next;
      BS.state.project.look = targetLook.id;
      BS.state.project.tokens = { ...targetLook.tokens };
      BS.canvas.renderProject();
      BS.pushHistory("canvas-theme");
      BS.scheduleSave();
      syncTopBarUI();
      BS.workspace.refreshPanel("tokens");
      BS.playSound("click");
      BS.toast(`Page canvas: ${next}`);
    },

    openAppSettingsModal() {
      const modal = document.getElementById("settings-modal");
      const body = document.getElementById("settings-modal-body");
      if (!modal || !body) return;
      modal.hidden = false;
      renderAppSettingsModal(body);
    },

    openMasterThemeModal() {
      const modal = document.getElementById("master-theme-modal");
      const body = document.getElementById("master-theme-modal-body");
      if (!modal || !body) return;
      modal.hidden = false;
      BS.panels.renderMasterTheme(body, true);
    },

    async loadTemplate(templateId, createNewProject = false) {
      const tpl = BS.getTemplate(templateId);
      const look = BS.LOOKS.find((l) => l.id === tpl.look) || BS.LOOKS[0];
      const nextProj = {
        ...BS.state.project,
        id: createNewProject ? BS.uid("proj") : BS.state.project.id,
        title: tpl.name,
        templateId: tpl.id,
        canvasTheme: tpl.theme,
        look: look.id,
        tokens: { ...look.tokens },
        customCSS: "",
        customJS: "",
        cursor: { mode: "none", lerp: 0.18 },
        pages: [{ id: "page_home", name: "Home", slug: "index", html: tpl.build() }],
        activePageId: "page_home",
        html: tpl.build(),
        versions: createNewProject ? [] : (BS.state.project.versions || []),
        updatedAt: Date.now()
      };
      await BS.activateProject(nextProj, { saveToVfs: true, reason: "load-template" });
      BS.playSound("snap");
      BS.toast(`Loaded template: ${tpl.name}`);
    },

    openProjectsModal(initialTab = "templates") {
      const modal = document.getElementById("projects-modal");
      if (!modal) return;
      modal.hidden = false;
      renderProjectsModal(initialTab);
    }
  };

  function applyEditorSettings() {
    const html = document.documentElement;
    html.setAttribute("data-theme", BS.state.editorTheme === "light" ? "light" : "dark");
    html.setAttribute("data-accent", BS.state.editorAccent || "graphite");
    html.setAttribute("data-density", BS.state.editorDensity || "comfortable");
    const font = BS.state.editorFont || "Inter";
    if (!["Inter", "Plus Jakarta Sans", "JetBrains Mono", "system-ui"].includes(font)) {
      BS.loadGoogleFont(font, false);
    }
    const fontStack = font === "system-ui"
      ? 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
      : `"${font}", "Inter", system-ui, sans-serif`;
    html.style.setProperty("--font-ui", fontStack);
  }

  function renderAppSettingsModal(body) {
    const curTheme = BS.state.editorTheme;
    const curAccent = BS.state.editorAccent;
    const curDensity = BS.state.editorDensity;
    const curFont = BS.state.editorFont || "Inter";
    const uiFontPresets = ["Inter", "Plus Jakarta Sans", "DM Sans", "Manrope", "IBM Plex Sans", "Space Grotesk", "Outfit", "system-ui"];

    body.innerHTML = `
      <div class="panel-section">
        <div class="panel-heading"><span>Editor theme &amp; appearance</span></div>
        <div class="field-row-inline">
          <span class="field-label">Color mode</span>
          <div class="segmented">
            <button type="button" class="segmented-btn ${curTheme === "dark" ? "is-active" : ""}" data-set-theme="dark">Dark</button>
            <button type="button" class="segmented-btn ${curTheme === "light" ? "is-active" : ""}" data-set-theme="light">Light</button>
          </div>
        </div>
        <div class="field-row-inline">
          <span class="field-label">Calm neutral tone</span>
          <div class="segmented">
            ${[
              ["graphite", "Graphite"],
              ["stone", "Warm stone"],
              ["slate", "Cool slate"],
              ["sage", "Sage"]
            ].map(([id, lbl]) => `<button type="button" class="segmented-btn ${curAccent === id ? "is-active" : ""}" data-set-accent="${id}">${lbl}</button>`).join("")}
          </div>
        </div>
        <div class="field-row-inline">
          <span class="field-label">Control density</span>
          <div class="segmented">
            <button type="button" class="segmented-btn ${curDensity === "comfortable" ? "is-active" : ""}" data-set-density="comfortable">Comfortable</button>
            <button type="button" class="segmented-btn ${curDensity === "compact" ? "is-active" : ""}" data-set-density="compact">Compact</button>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Editor UI typography</span></div>
        <div class="field-row">
          <label class="field-label" for="set-ui-font">Interface font family</label>
          <select id="set-ui-font" class="field-select">
            ${uiFontPresets.map((f) => `<option value="${f}" ${curFont === f ? "selected" : ""}>${f === "system-ui" ? "System UI" : f}</option>`).join("")}
            ${!uiFontPresets.includes(curFont) ? `<option value="${BS.esc(curFont)}" selected>${BS.esc(curFont)} (Google Font)</option>` : ""}
          </select>
        </div>
        <div class="field-row">
          <label class="field-label" for="set-custom-ui-font">Or load any Google Font for the Editor UI</label>
          <div style="display:flex;gap:6px;">
            <input type="text" id="set-custom-ui-font" class="field-input" placeholder="Type any Google Font name (e.g. Geist, Sora, Rubik)">
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="set-apply-ui-font">Apply font</button>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Workspace tools &amp; diagnostics</span></div>
        <div class="field-row-inline">
          <span class="field-label">Micro-sounds (Web Audio clicks)</span>
          <input type="checkbox" id="set-sound" ${BS.state.soundEnabled ? "checked" : ""}>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button type="button" class="pill-btn pill-btn-sm" id="set-open-master">Open Master webpage theme</button>
          <button type="button" class="pill-btn pill-btn-sm" id="set-run-audit">Run accessibility audit</button>
          <button type="button" class="pill-btn pill-btn-sm" id="set-focus-mode">Focus canvas mode (Ctrl+\\)</button>
          <button type="button" class="pill-btn pill-btn-sm" id="set-reset-layout">Reset workspace layout</button>
        </div>
      </div>
    `;

    body.querySelectorAll("[data-set-theme]").forEach((b) => b.addEventListener("click", () => {
      BS.state.editorTheme = b.dataset.setTheme;
      localStorage.setItem("bs_editor_theme", BS.state.editorTheme);
      applyEditorSettings(); renderAppSettingsModal(body); BS.playSound("click");
    }));

    body.querySelectorAll("[data-set-accent]").forEach((b) => b.addEventListener("click", () => {
      BS.state.editorAccent = b.dataset.setAccent;
      localStorage.setItem("bs_editor_accent", BS.state.editorAccent);
      applyEditorSettings(); renderAppSettingsModal(body); BS.playSound("click");
    }));

    body.querySelectorAll("[data-set-density]").forEach((b) => b.addEventListener("click", () => {
      BS.state.editorDensity = b.dataset.setDensity;
      localStorage.setItem("bs_editor_density", BS.state.editorDensity);
      applyEditorSettings(); renderAppSettingsModal(body); BS.playSound("click");
    }));

    body.querySelector("#set-ui-font").addEventListener("change", (e) => {
      BS.app.setEditorFont(e.target.value);
      renderAppSettingsModal(body);
    });

    const applyCustomFont = () => {
      const val = body.querySelector("#set-custom-ui-font").value.trim();
      if (!val) return;
      BS.app.setEditorFont(val);
      renderAppSettingsModal(body);
    };
    body.querySelector("#set-apply-ui-font").addEventListener("click", applyCustomFont);
    body.querySelector("#set-custom-ui-font").addEventListener("keydown", (e) => { if (e.key === "Enter") applyCustomFont(); });

    body.querySelector("#set-sound").addEventListener("change", (e) => {
      BS.state.soundEnabled = e.target.checked;
      if (BS.state.soundEnabled) BS.playSound("snap");
    });

    const closeModal = () => { const m = document.getElementById("settings-modal"); if (m) m.hidden = true; };
    body.querySelector("#set-open-master").addEventListener("click", () => { closeModal(); BS.app.openMasterThemeModal(); });
    body.querySelector("#set-run-audit").addEventListener("click", () => { closeModal(); BS.audit.runAuditModal(); });
    body.querySelector("#set-focus-mode").addEventListener("click", () => { closeModal(); BS.app.toggleFocusCanvas(); });
    body.querySelector("#set-reset-layout").addEventListener("click", () => { closeModal(); BS.workspace.resetLayout(); });
  }

  async function loadPersistedWorkspace() {
    const [projects, assets, extensions] = await Promise.all([
      BS.vfs.getAll("projects"),
      BS.vfs.getAll("assets"),
      BS.vfs.getAll("extensions")
    ]);
    BS.state.projectsIndex = projects.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    BS.state.assets = assets;
    BS.state.extensions = extensions;

    const lastId = localStorage.getItem("bs_last_project_id");
    const found = projects.find((p) => p.id === lastId) || projects[0];
    if (found && typeof found.html === "string") {
      BS.state.project = BS.normalizeProject(found);
      try { localStorage.setItem("bs_last_project_id", BS.state.project.id); } catch (_) {}
    } else {
      const defTpl = BS.getTemplate("saas-landing");
      BS.state.project.html = defTpl.build();
      BS.state.project.title = "Meridian Cloud";
      try { localStorage.setItem("bs_last_project_id", BS.state.project.id); } catch (_) {}
      await BS.vfs.put("projects", BS.state.project);
      BS.state.projectsIndex = [BS.state.project];
    }
  }

  function syncTopBarUI() {
    const titleInp = document.getElementById("site-title-input");
    if (titleInp) titleInp.value = BS.state.project.title || "Untitled Site";

    const verPill = document.getElementById("btn-version-pill");
    const vCount = Math.max(1, (BS.state.project.versions || []).length);
    if (verPill) verPill.textContent = `v${vCount}`;

    const cChipLbl = document.getElementById("canvas-theme-chip-lbl");
    if (cChipLbl) cChipLbl.textContent = BS.state.project.canvasTheme === "light" ? "Page light" : "Page dark";
  }

  function renderProjectsModal(tab) {
    const body = document.getElementById("projects-modal-body");
    const modal = document.getElementById("projects-modal");
    if (!body || !modal) return;

    modal.querySelectorAll("[data-proj-tab]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.projTab === tab));

    if (tab === "templates") {
      body.innerHTML = `<div class="templates-grid" id="tpl-grid"></div>`;
      const grid = body.querySelector("#tpl-grid");
      BS.TEMPLATES.forEach((tpl) => {
        const card = document.createElement("div");
        card.className = "template-card";
        card.innerHTML = `
          <div class="template-preview ${tpl.theme === "light" ? "is-light" : "is-dark"}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11px;font-weight:500;">${BS.esc(tpl.name)}</span>
              <span style="font-size:10px;opacity:0.65;">${tpl.theme}</span>
            </div>
            <div class="template-mini-lines">
              <div class="template-mini-bar" style="width:74%;"></div>
              <div class="template-mini-bar" style="width:52%;"></div>
              <div class="template-mini-bar" style="width:88%;"></div>
            </div>
          </div>
          <div class="template-body">
            <h3 class="template-name">${BS.esc(tpl.name)}</h3>
            <p class="template-desc">${BS.esc(tpl.desc)}</p>
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" data-use-tpl="${tpl.id}">Use template</button>
          </div>
        `;
        card.querySelector("[data-use-tpl]").addEventListener("click", () => { modal.hidden = true; BS.app.loadTemplate(tpl.id, true); });
        grid.appendChild(card);
      });
      return;
    }

    const list = BS.state.projectsIndex || [];
    if (list.length === 0) { body.innerHTML = `<div class="empty-state-box"><p class="panel-muted">No saved projects yet.</p></div>`; return; }

    body.innerHTML = "";
    list.forEach((proj) => {
      const row = document.createElement("div");
      row.className = "version-card";
      const isCur = proj.id === BS.state.project.id;
      row.innerHTML = `
        <div class="version-top"><span class="version-name">${BS.esc(proj.title || "Untitled")} ${isCur ? "(active)" : ""}</span><span class="layer-tag">${proj.canvasTheme || "dark"}</span></div>
        <div class="version-meta">Updated ${new Date(proj.updatedAt || Date.now()).toLocaleString()}</div>
        <div class="version-actions">
          <button type="button" class="pill-btn pill-btn-sm" data-open-p>Open project</button>
          ${!isCur ? `<button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-del-p>Delete</button>` : ""}
        </div>
      `;
      row.querySelector("[data-open-p]").addEventListener("click", async () => {
        await BS.activateProject(proj, { saveToVfs: false, reason: "open-project" });
        modal.hidden = true;
        BS.toast(`Opened "${proj.title}"`);
      });
      row.querySelector("[data-del-p]")?.addEventListener("click", async () => {
        await BS.vfs.del("projects", proj.id);
        BS.state.projectsIndex = BS.state.projectsIndex.filter((p) => p.id !== proj.id);
        renderProjectsModal("saved");
        BS.toast("Deleted project");
      });
      body.appendChild(row);
    });
  }

  function renderQuickPaletteMenu() {
    const menu = document.getElementById("quick-palette-menu");
    if (!menu) return;
    const curLook = BS.state.project.look;
    menu.innerHTML = `
      <div class="panel-heading" style="margin-bottom:4px;">
        <span>Quick color palettes (${BS.LOOKS.length})</span>
        <button type="button" class="reset-link-btn" id="qp-open-master">Full studio</button>
      </div>
      <div class="qp-grid">
        ${BS.LOOKS.map((l) => `
          <button type="button" class="qp-card ${l.id === curLook ? "is-active" : ""}" data-qp-look="${l.id}">
            <div class="look-swatches">
              <span class="look-swatch" style="background:${l.tokens["--c-bg"]}"></span>
              <span class="look-swatch" style="background:${l.tokens["--c-surface"]}"></span>
              <span class="look-swatch" style="background:${l.tokens["--c-border"]}"></span>
              <span class="look-swatch" style="background:${l.tokens["--c-primary"]}"></span>
            </div>
            <span class="look-name">${BS.esc(l.name)}</span>
          </button>
        `).join("")}
      </div>
    `;
    menu.querySelector("#qp-open-master").addEventListener("click", () => {
      menu.hidden = true;
      BS.app.openMasterThemeModal();
    });
    menu.querySelectorAll("[data-qp-look]").forEach((btn) => {
      btn.addEventListener("click", () => {
        BS.applyLook(btn.dataset.qpLook);
        renderQuickPaletteMenu();
      });
    });
  }

  function renderPageTabs() {
    const listEl = document.getElementById("page-tabs-list");
    if (!listEl || !BS.pages) return;
    const pages = BS.pages.getAll();
    const activeId = BS.state.project.activePageId;
    listEl.innerHTML = "";

    pages.forEach((pg) => {
      const isAct = pg.id === activeId;
      const tab = document.createElement("div");
      tab.className = `page-tab${isAct ? " is-active" : ""}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", isAct ? "true" : "false");
      tab.dataset.pageId = pg.id;
      tab.title = `Switch to ${pg.name} (/${pg.slug === "index" ? "" : pg.slug}) · double-click to rename`;

      tab.innerHTML = `
        <span class="page-tab-name">${BS.esc(pg.name)}</span>
        <span class="page-tab-slug">/${BS.esc(pg.slug === "index" ? "" : pg.slug)}</span>
        ${isAct ? `
          <button type="button" class="page-tab-act" data-pg-act="rename" title="Rename page" aria-label="Rename page">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M11 2.5l2.5 2.5-8 8L3 13.5l.5-2.5 7.5-8.5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" class="page-tab-act" data-pg-act="dup" title="Duplicate page" aria-label="Duplicate page">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="8" height="8" rx="1.4" stroke="currentColor" stroke-width="1.35"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.35"/></svg>
          </button>
          ${pages.length > 1 ? `
            <button type="button" class="page-tab-act is-danger" data-pg-act="del" title="Delete page" aria-label="Delete page">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
            </button>
          ` : ""}
        ` : ""}
      `;

      tab.addEventListener("click", (e) => {
        const actBtn = e.target.closest("[data-pg-act]");
        if (actBtn) {
          e.stopPropagation();
          const act = actBtn.dataset.pgAct;
          if (act === "rename") {
            const next = window.prompt("Rename page:", pg.name);
            if (next && next.trim()) BS.pages.renamePage(pg.id, next.trim());
          } else if (act === "dup") {
            BS.pages.duplicatePage(pg.id);
          } else if (act === "del") {
            BS.pages.deletePage(pg.id);
          }
          return;
        }
        if (!isAct) BS.pages.switchPage(pg.id);
      });

      tab.addEventListener("dblclick", (e) => {
        if (e.target.closest("[data-pg-act]")) return;
        const next = window.prompt("Rename page:", pg.name);
        if (next && next.trim()) BS.pages.renamePage(pg.id, next.trim());
      });

      listEl.appendChild(tab);
    });
  }

  function bindTopBarControls() {
    document.getElementById("btn-toggle-left")?.addEventListener("click", () => BS.workspace.toggleDockCollapsed("left"));
    document.getElementById("btn-toggle-right")?.addEventListener("click", () => BS.workspace.toggleDockCollapsed("right"));
    document.getElementById("btn-home")?.addEventListener("click", () => BS.home.open("recent"));
    document.getElementById("btn-projects")?.addEventListener("click", () => BS.app.openProjectsModal("templates"));
    document.getElementById("btn-version-pill")?.addEventListener("click", () => BS.workspace.openPanel("versions"));
    document.getElementById("btn-add-page")?.addEventListener("click", () => {
      const nextNum = (BS.pages?.getAll()?.length || 1) + 1;
      const defaultNames = ["About", "Pricing", "Work", "Contact", "Journal"];
      const suggestion = defaultNames[(nextNum - 2) % defaultNames.length] || `Page ${nextNum}`;
      BS.pages.addPage(suggestion);
    });
    document.getElementById("btn-fullpage-view")?.addEventListener("click", () => BS.app.toggleFullPageView());

    const titleInp = document.getElementById("site-title-input");
    titleInp?.addEventListener("input", () => { BS.state.project.title = titleInp.value; BS.scheduleSave(); });

    document.querySelectorAll("#mode-switcher [data-mode]").forEach((btn) => btn.addEventListener("click", () => BS.app.setMode(btn.dataset.mode)));

    document.querySelectorAll("#viewport-switcher [data-vp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#viewport-switcher [data-vp]").forEach((b) => b.classList.toggle("is-active", b === btn));
        BS.canvas.setViewport(Number(btn.dataset.vp));
        BS.canvas.fitToScreen();
        BS.playSound("click");
      });
    });

    document.getElementById("vp-width-input")?.addEventListener("change", (e) => BS.canvas.setViewport(Number(e.target.value)));

    // Zoom & Canvas bar
    document.getElementById("btn-zoom-in")?.addEventListener("click", () => BS.canvas.setZoom((BS.state.zoom || 1) + 0.1));
    document.getElementById("btn-zoom-out")?.addEventListener("click", () => BS.canvas.setZoom((BS.state.zoom || 1) - 0.1));
    document.getElementById("btn-zoom-reset")?.addEventListener("click", () => {
      if (Math.abs((BS.state.zoom || 1) - 1) < 0.02) BS.canvas.fitToScreen(); else BS.canvas.setZoom(1);
    });
    document.getElementById("btn-zoom-fit")?.addEventListener("click", () => BS.canvas.fitToScreen());
    document.getElementById("btn-zoom-100")?.addEventListener("click", () => BS.canvas.setZoom(1));
    document.getElementById("btn-grid-toggle")?.addEventListener("click", () => BS.canvas.toggleGrid());
    document.getElementById("btn-canvas-theme-chip")?.addEventListener("click", () => BS.app.toggleCanvasTheme());

    document.getElementById("btn-undo")?.addEventListener("click", () => BS.undo());
    document.getElementById("btn-redo")?.addEventListener("click", () => BS.redo());
    document.getElementById("btn-cmd-palette")?.addEventListener("click", () => BS.audit.openCommandPalette());

    // Dedicated Dark/Light Mode Toggle (ONLY toggles dark/light chrome)
    document.getElementById("btn-theme-toggle")?.addEventListener("click", () => BS.app.toggleEditorTheme());

    // Quick Palette Popover & Master Theme Guide
    const qpTrigger = document.getElementById("btn-quick-palette");
    const qpMenu = document.getElementById("quick-palette-menu");
    qpTrigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = qpMenu.hidden;
      document.querySelectorAll(".popover-menu").forEach((m) => { m.hidden = true; });
      if (willOpen) renderQuickPaletteMenu();
      qpMenu.hidden = !willOpen;
      qpTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });

    document.getElementById("btn-app-settings")?.addEventListener("click", () => BS.app.openAppSettingsModal());
    document.getElementById("btn-exit-focus")?.addEventListener("click", () => BS.app.toggleFocusCanvas());

    // Export Popover
    const expTrigger = document.getElementById("btn-export-trigger");
    const expMenu = document.getElementById("export-menu");
    expTrigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = expMenu.hidden;
      document.querySelectorAll(".popover-menu").forEach((m) => { m.hidden = true; });
      expMenu.hidden = !willOpen;
      expTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (expMenu && !expMenu.hidden && !expMenu.contains(e.target)) { expMenu.hidden = true; expTrigger?.setAttribute("aria-expanded", "false"); }
      if (qpMenu && !qpMenu.hidden && !qpMenu.contains(e.target)) { qpMenu.hidden = true; qpTrigger?.setAttribute("aria-expanded", "false"); }
    });

    document.getElementById("btn-export-html")?.addEventListener("click", () => BS.exporter.downloadHTML());
    document.getElementById("btn-export-zip")?.addEventListener("click", () => BS.exporter.downloadZIP());
    document.getElementById("btn-export-json")?.addEventListener("click", () => BS.exporter.downloadProjectJSON());
    document.getElementById("btn-preview-tab")?.addEventListener("click", () => BS.app.openPreviewTab());
    document.getElementById("btn-copy-html")?.addEventListener("click", () => BS.exporter.copyCleanHTML());

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => { const m = document.getElementById(btn.dataset.closeModal); if (m) m.hidden = true; });
    });
    document.querySelectorAll(".modal-backdrop").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) m.hidden = true; }));
    document.querySelectorAll("[data-proj-tab]").forEach((btn) => btn.addEventListener("click", () => renderProjectsModal(btn.dataset.projTab)));
  }

  function bindGlobalEvents() {
    BS.on("selection:change", () => {
      BS.workspace.refreshPanel("inspector");
      BS.workspace.refreshPanel("format");
      BS.workspace.refreshPanel("motion");
      BS.workspace.refreshPanel("layers");
      BS.codeEditor.refreshOpenEditors();
    });
    BS.on("canvas:mutated", () => { BS.workspace.refreshPanel("layers"); BS.codeEditor.refreshOpenEditors(); });
    BS.on("recent-blocks:change", () => BS.workspace.refreshPanel("tools"));
    BS.on("project:restored", () => { BS.canvas.renderProject(); syncTopBarUI(); renderPageTabs(); BS.workspace.refreshAllVisible(); BS.codeEditor.refreshOpenEditors(); });
    BS.on("project:switched", () => { syncTopBarUI(); renderPageTabs(); BS.workspace.refreshAllVisible(); BS.codeEditor.refreshOpenEditors(); });
    BS.on("pages:change", () => { renderPageTabs(); syncTopBarUI(); });
    BS.on("canvas-theme:change", syncTopBarUI);
    BS.on("versions:change", syncTopBarUI);
    BS.on("assets:change", () => BS.workspace.refreshPanel("assets"));
    BS.on("history:change", ({ canUndo, canRedo }) => {
      const u = document.getElementById("btn-undo"), r = document.getElementById("btn-redo");
      if (u) u.disabled = !canUndo; if (r) r.disabled = !canRedo;
    });

    document.addEventListener("keydown", (e) => {
      const mod = e.metaKey || e.ctrlKey;
      const inInput = isTextInput(e.target);

      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); BS.audit.openCommandPalette(); }
      else if (mod && e.key === "\\") { e.preventDefault(); BS.app.toggleFocusCanvas(); }
      else if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); BS.createVersion(); }
      else if (mod && !e.shiftKey && e.key.toLowerCase() === "z" && !inInput) { e.preventDefault(); BS.undo(); }
      else if (mod && e.shiftKey && e.key.toLowerCase() === "z" && !inInput) { e.preventDefault(); BS.redo(); }
      else if (mod && e.key.toLowerCase() === "d" && !inInput && BS.state.selectedSecId) { e.preventDefault(); BS.canvas.duplicateSection(BS.state.selectedSecId); }
      else if (mod && e.key.toLowerCase() === "c" && !inInput && BS.state.selectedSecId && !window.getSelection()?.toString()) { e.preventDefault(); BS.canvas.copySelectedSection(); }
      else if (mod && e.key.toLowerCase() === "v" && !inInput && BS.state.copiedSectionHTML) { e.preventDefault(); BS.canvas.pasteSectionBelow(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && !inInput && BS.state.selectedSecId && BS.state.selectedEl?.dataset?.secId) { e.preventDefault(); BS.canvas.deleteSection(BS.state.selectedSecId); }
      else if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop, .popover-menu").forEach((m) => { m.hidden = true; });
        BS.colorPicker.close();
      }
    });
  }

  function isTextInput(el) {
    return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
  }

  function bindFileInputs() {
    document.getElementById("asset-file-input")?.addEventListener("change", async (e) => {
      for (const f of Array.from(e.target.files || [])) await BS.ingestDroppedFile(f, false);
      e.target.value = "";
    });
    document.getElementById("ext-file-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await BS.installExtensionHTML(file.name.replace(/\.html?$/i, ""), await file.text());
      e.target.value = "";
    });
    document.getElementById("project-import-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await BS.home.importFile(file);
      e.target.value = "";
    });
  }

  document.addEventListener("DOMContentLoaded", () => BS.app.init());
})();
