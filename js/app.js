/* ==========================================================================
   beStudio Pro: Application Bootstrap, Top Bar Controls & Global Shortcuts
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  BS.app = {
    async init() {
      applyEditorTheme(BS.state.editorTheme);

      // Initialize subsystems
      BS.canvas.init();
      BS.formatting.init();
      BS.codeEditor.init();
      BS.panels.init();
      BS.audit.init();

      // Load persisted IndexedDB data
      await loadPersistedWorkspace();

      // Init workspace docks & floating panels
      BS.workspace.init();

      // Render project into canvas
      BS.canvas.renderProject();
      BS.canvas.setViewport(1280);
      BS.pushHistory("initial");

      syncTopBarUI();
      bindTopBarControls();
      bindGlobalEvents();
      bindFileInputs();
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
        if (mode === "preview") {
          root.querySelectorAll("[contenteditable]").forEach((n) => {
            n.dataset.wasEditable = "1";
            n.removeAttribute("contenteditable");
          });
          document.getElementById("canvas-selection-bar")?.setAttribute("hidden", "");
          document.getElementById("floating-format-bar")?.setAttribute("hidden", "");
          // Execute custom JS safely in preview
          if (BS.state.project.customJS && BS.state.project.customJS.trim()) {
            try { new Function(BS.state.project.customJS)(); } catch (e) { BS.toast(`Preview JS error: ${e.message}`); }
          }
        } else {
          root.querySelectorAll("[data-was-editable]").forEach((n) => {
            n.setAttribute("contenteditable", "true");
            n.removeAttribute("data-was-editable");
          });
          BS.canvas.selectSection(BS.state.selectedSecId);
        }
      }
      BS.playSound("click");
    },

    toggleEditorTheme() {
      const next = BS.state.editorTheme === "dark" ? "light" : "dark";
      BS.state.editorTheme = next;
      localStorage.setItem("bs_editor_theme", next);
      applyEditorTheme(next);
      BS.playSound("click");
      BS.toast(`Editor chrome: ${next}`);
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
      BS.toast(`Canvas theme: ${next}`);
    },

    loadTemplate(templateId, createNewProject = false) {
      const tpl = BS.getTemplate(templateId);
      const look = BS.LOOKS.find((l) => l.id === tpl.look) || BS.LOOKS[0];
      const base = {
        id: createNewProject ? BS.uid("proj") : BS.state.project.id,
        title: tpl.name,
        templateId: tpl.id,
        canvasTheme: tpl.theme,
        look: look.id,
        tokens: { ...look.tokens },
        fontPairing: "jakarta-inter",
        customCSS: "",
        customJS: "",
        cursor: { mode: "none", lerp: 0.18 },
        html: tpl.build(),
        versions: createNewProject ? [] : (BS.state.project.versions || []),
        updatedAt: Date.now()
      };
      BS.state.project = base;
      BS.state.selectedSecId = null;
      BS.state.selectedEl = null;
      BS.canvas.renderProject();
      BS.pushHistory("load-template");
      BS.scheduleSave();
      syncTopBarUI();
      BS.workspace.refreshAllVisible();
      BS.codeEditor.refreshOpenEditors();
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

  function applyEditorTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "light" ? "light" : "dark");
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
    if (found && found.html) {
      BS.state.project = { ...BS.state.project, ...found };
    } else {
      const defTpl = BS.getTemplate("saas-landing");
      BS.state.project.html = defTpl.build();
      BS.state.project.title = "Meridian Cloud";
      await BS.vfs.put("projects", BS.state.project);
    }
  }

  function syncTopBarUI() {
    const titleInp = document.getElementById("site-title-input");
    if (titleInp) titleInp.value = BS.state.project.title || "Untitled Site";

    const verPill = document.getElementById("btn-version-pill");
    const vCount = Math.max(1, (BS.state.project.versions || []).length);
    if (verPill) verPill.textContent = `v${vCount}`;

    const isLight = BS.state.project.canvasTheme === "light";
    const cDot = document.getElementById("canvas-theme-dot");
    const cLbl = document.getElementById("canvas-theme-label");
    if (cDot) cDot.classList.toggle("is-light", isLight);
    if (cLbl) cLbl.textContent = isLight ? "Canvas light" : "Canvas dark";
  }

  function renderProjectsModal(tab) {
    const body = document.getElementById("projects-modal-body");
    const modal = document.getElementById("projects-modal");
    if (!body || !modal) return;

    modal.querySelectorAll("[data-proj-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.projTab === tab);
    });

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
              <span style="font-size:10px;opacity:0.6;">${tpl.theme}</span>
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
        card.querySelector("[data-use-tpl]").addEventListener("click", () => {
          modal.hidden = true;
          BS.app.loadTemplate(tpl.id, true);
        });
        grid.appendChild(card);
      });
      return;
    }

    // Saved Projects tab
    const list = BS.state.projectsIndex || [];
    if (list.length === 0) {
      body.innerHTML = `<p class="panel-muted">No saved projects yet.</p>`;
      return;
    }

    body.innerHTML = "";
    list.forEach((proj) => {
      const row = document.createElement("div");
      row.className = "version-card";
      const isCur = proj.id === BS.state.project.id;
      row.innerHTML = `
        <div class="version-top">
          <span class="version-name">${BS.esc(proj.title || "Untitled")} ${isCur ? "(active)" : ""}</span>
          <span class="layer-tag">${proj.canvasTheme || "dark"}</span>
        </div>
        <div class="version-meta">Updated ${new Date(proj.updatedAt || Date.now()).toLocaleString()}</div>
        <div class="version-actions">
          <button type="button" class="pill-btn pill-btn-sm" data-open-p>Open project</button>
          ${!isCur ? `<button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-del-p>Delete</button>` : ""}
        </div>
      `;
      row.querySelector("[data-open-p]").addEventListener("click", () => {
        BS.state.project = { ...proj };
        BS.state.selectedSecId = null;
        BS.canvas.renderProject();
        syncTopBarUI();
        BS.workspace.refreshAllVisible();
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

  function bindTopBarControls() {
    document.getElementById("btn-projects")?.addEventListener("click", () => BS.app.openProjectsModal("templates"));
    document.getElementById("btn-version-pill")?.addEventListener("click", () => BS.workspace.openPanel("versions"));

    const titleInp = document.getElementById("site-title-input");
    titleInp?.addEventListener("input", () => {
      BS.state.project.title = titleInp.value;
      BS.scheduleSave();
    });

    // Mode switcher
    document.querySelectorAll("#mode-switcher [data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => BS.app.setMode(btn.dataset.mode));
    });

    // Viewport switcher
    document.querySelectorAll("#viewport-switcher [data-vp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#viewport-switcher [data-vp]").forEach((b) => b.classList.toggle("is-active", b === btn));
        BS.canvas.setViewport(Number(btn.dataset.vp));
        BS.playSound("click");
      });
    });

    document.getElementById("vp-width-input")?.addEventListener("change", (e) => {
      BS.canvas.setViewport(Number(e.target.value));
    });

    document.getElementById("btn-undo")?.addEventListener("click", () => BS.undo());
    document.getElementById("btn-redo")?.addEventListener("click", () => BS.redo());
    document.getElementById("btn-cmd-palette")?.addEventListener("click", () => BS.audit.openCommandPalette());
    document.getElementById("btn-audit")?.addEventListener("click", () => BS.audit.runAuditModal());

    const soundBtn = document.getElementById("btn-sound");
    soundBtn?.addEventListener("click", () => {
      BS.state.soundEnabled = !BS.state.soundEnabled;
      soundBtn.setAttribute("aria-pressed", BS.state.soundEnabled ? "true" : "false");
      soundBtn.title = BS.state.soundEnabled ? "Micro-sounds on" : "Micro-sounds off";
      if (BS.state.soundEnabled) BS.playSound("snap");
      BS.toast(BS.state.soundEnabled ? "Micro-sounds enabled" : "Micro-sounds muted");
    });

    document.getElementById("btn-canvas-theme")?.addEventListener("click", () => BS.app.toggleCanvasTheme());
    document.getElementById("btn-editor-theme")?.addEventListener("click", () => BS.app.toggleEditorTheme());
    document.getElementById("btn-reset-layout")?.addEventListener("click", () => BS.workspace.resetLayout());

    // Export Popover Menu
    const expTrigger = document.getElementById("btn-export-trigger");
    const expMenu = document.getElementById("export-menu");
    expTrigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = expMenu.hidden;
      expMenu.hidden = !open;
      expTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", () => {
      if (expMenu && !expMenu.hidden) {
        expMenu.hidden = true;
        expTrigger?.setAttribute("aria-expanded", "false");
      }
    });

    document.getElementById("btn-export-html")?.addEventListener("click", () => BS.exporter.downloadHTML());
    document.getElementById("btn-export-zip")?.addEventListener("click", () => BS.exporter.downloadZIP());
    document.getElementById("btn-copy-html")?.addEventListener("click", () => BS.exporter.copyCleanHTML());

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = document.getElementById(btn.dataset.closeModal);
        if (m) m.hidden = true;
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((m) => {
      m.addEventListener("click", (e) => {
        if (e.target === m) m.hidden = true;
      });
    });

    document.querySelectorAll("[data-proj-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderProjectsModal(btn.dataset.projTab));
    });
  }

  function bindGlobalEvents() {
    // Sync panels on state changes
    BS.on("selection:change", () => {
      BS.workspace.refreshPanel("inspector");
      BS.workspace.refreshPanel("format");
      BS.workspace.refreshPanel("motion");
      BS.workspace.refreshPanel("layers");
      BS.codeEditor.refreshOpenEditors();
    });

    BS.on("canvas:mutated", () => {
      BS.workspace.refreshPanel("layers");
      BS.codeEditor.refreshOpenEditors();
    });

    BS.on("project:restored", () => {
      BS.canvas.renderProject();
      syncTopBarUI();
      BS.workspace.refreshAllVisible();
      BS.codeEditor.refreshOpenEditors();
    });

    BS.on("project:switched", () => {
      syncTopBarUI();
      BS.workspace.refreshAllVisible();
    });

    BS.on("canvas-theme:change", syncTopBarUI);
    BS.on("versions:change", syncTopBarUI);
    BS.on("assets:change", () => BS.workspace.refreshPanel("assets"));

    BS.on("history:change", ({ canUndo, canRedo }) => {
      const u = document.getElementById("btn-undo");
      const r = document.getElementById("btn-redo");
      if (u) u.disabled = !canUndo;
      if (r) r.disabled = !canRedo;
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        BS.audit.openCommandPalette();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        BS.createVersion();
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === "z" && !isTextInput(e.target)) {
        e.preventDefault();
        BS.undo();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "z" && !isTextInput(e.target)) {
        e.preventDefault();
        BS.redo();
      } else if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach((m) => { m.hidden = true; });
      }
    });
  }

  function isTextInput(el) {
    if (!el) return false;
    return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
  }

  function bindFileInputs() {
    document.getElementById("asset-file-input")?.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) await BS.ingestDroppedFile(f, false);
      e.target.value = "";
    });

    document.getElementById("ext-file-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const html = await file.text();
      await BS.installExtensionHTML(file.name.replace(/\.html?$/i, ""), html);
      e.target.value = "";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    BS.app.init();
  });
})();
