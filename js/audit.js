/* ==========================================================================
   beStudio Pro: Command Palette (Cmd/Ctrl+K) & Accessibility/Responsive Auditor
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  let cmdIndex = 0;
  let currentItems = [];

  BS.audit = {
    init() {
      const cmdModal = document.getElementById("cmd-modal");
      const cmdInput = document.getElementById("cmd-input");

      if (cmdInput) {
        cmdInput.addEventListener("input", () => {
          cmdIndex = 0;
          renderCmdResults(cmdInput.value);
        });
        cmdInput.addEventListener("keydown", (e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            cmdIndex = Math.min(currentItems.length - 1, cmdIndex + 1);
            highlightCmdItem();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            cmdIndex = Math.max(0, cmdIndex - 1);
            highlightCmdItem();
          } else if (e.key === "Enter") {
            e.preventDefault();
            const item = currentItems[cmdIndex];
            if (item) { this.closeCommandPalette(); item.run(); }
          } else if (e.key === "Escape") {
            this.closeCommandPalette();
          }
        });
      }

      if (cmdModal) {
        cmdModal.addEventListener("click", (e) => {
          if (e.target === cmdModal) this.closeCommandPalette();
        });
      }
    },

    openCommandPalette() {
      const modal = document.getElementById("cmd-modal");
      const inp = document.getElementById("cmd-input");
      if (!modal || !inp) return;
      modal.hidden = false;
      inp.value = "";
      cmdIndex = 0;
      renderCmdResults("");
      setTimeout(() => inp.focus(), 10);
    },

    closeCommandPalette() {
      const modal = document.getElementById("cmd-modal");
      if (modal) modal.hidden = true;
    },

    runAuditModal() {
      const modal = document.getElementById("audit-modal");
      const body = document.getElementById("audit-modal-body");
      if (!modal || !body) return;
      modal.hidden = false;

      const report = performSiteAudit();
      body.innerHTML = `
        <div class="audit-summary">
          <div class="audit-stat"><div class="audit-stat-val">${report.passed}</div><div class="audit-stat-label">Checks passed</div></div>
          <div class="audit-stat"><div class="audit-stat-val">${report.warnings}</div><div class="audit-stat-label">Warnings</div></div>
          <div class="audit-stat"><div class="audit-stat-val">${report.errors}</div><div class="audit-stat-label">Issues found</div></div>
          <div class="audit-stat"><div class="audit-stat-val">${report.contrast}:1</div><div class="audit-stat-label">Text contrast</div></div>
        </div>
        <div id="audit-items"></div>
      `;

      const list = body.querySelector("#audit-items");
      report.items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "audit-item";
        row.innerHTML = `
          <div>
            <div style="font-weight:500;margin-bottom:2px;">${BS.esc(item.title)}</div>
            <div style="font-size:12px;color:var(--text-secondary);">${BS.esc(item.detail)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            ${item.secId ? `<button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-jump-sec="${BS.esc(item.secId)}">Inspect</button>` : ""}
            <span class="audit-badge ${item.level}">${item.level === "pass" ? "Pass" : item.level === "warn" ? "Warning" : "Issue"}</span>
          </div>
        `;
        row.querySelector("[data-jump-sec]")?.addEventListener("click", () => {
          modal.hidden = true;
          BS.canvas.selectSection(item.secId, item.el || null);
          item.el?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        list.appendChild(row);
      });
      BS.playSound("click");
    }
  };

  function buildCommandItems() {
    const items = [
      { name: "Open Image Library", cat: "Media", tags: "photo picture gallery upload", run: () => BS.openImageLibrary((src, alt) => BS.canvas.insertMediaInsideContainer(null, src, alt, "image")) },
      { name: "Add image inside selected section (upload)", cat: "Media", tags: "photo picture insert upload", run: () => {
        const sec = BS.state.selectedSecId ? document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`) : null;
        const container = sec?.querySelector(":scope > .bs-inner") || sec;
        BS.canvas.openInsertMediaUpload(container, "image/*,.svg");
      }},
      { name: "Open Project Home Screen", cat: "Project", run: () => BS.home.open("recent") },
      { name: "Add new page tab", cat: "Pages", run: () => BS.pages.addPage() },
      { name: "Toggle Full-Page canvas view", cat: "Workspace", run: () => BS.app.toggleFullPageView() },
      { name: "Export project JSON (.json)", cat: "Export", run: () => BS.exporter.downloadProjectJSON() },
      { name: "Open App Settings (Theme & Editor UI Font)", cat: "Settings", run: () => BS.app.openAppSettingsModal() },
      { name: "Open Master Webpage Theme Guide", cat: "Theme", run: () => BS.app.openMasterThemeModal() },
      { name: "Toggle focus canvas mode (Ctrl+\\)", cat: "Workspace", run: () => BS.app.toggleFocusCanvas() },
      { name: "Toggle 12-column layout grid", cat: "Canvas", run: () => BS.canvas.toggleGrid() },
      { name: "Zoom: Fit canvas to screen", cat: "Canvas", run: () => BS.canvas.fitToScreen() },
      { name: "Zoom: Reset to 100%", cat: "Canvas", run: () => BS.canvas.setZoom(1) },
      { name: "Toggle editor chrome theme", cat: "Action", run: () => BS.app.toggleEditorTheme() },
      { name: "Toggle website canvas theme", cat: "Action", run: () => BS.app.toggleCanvasTheme() },
      { name: "Switch to Edit mode", cat: "Mode", run: () => BS.app.setMode("edit") },
      { name: "Switch to Split Code mode", cat: "Mode", run: () => BS.app.setMode("code") },
      { name: "Switch to Live Preview mode", cat: "Mode", run: () => BS.app.setMode("preview") },
      { name: "Preview production output in new tab", cat: "Preview", run: () => BS.app.openPreviewTab() },
      { name: "Save version snapshot", cat: "Version", run: () => BS.createVersion() },
      { name: "Run accessibility & responsive audit", cat: "Audit", run: () => BS.audit.runAuditModal() },
      { name: "Export standalone HTML", cat: "Export", run: () => BS.exporter.downloadHTML() },
      { name: "Export structured ZIP bundle", cat: "Export", run: () => BS.exporter.downloadZIP() },
      { name: "Reset workspace layout", cat: "Workspace", run: () => BS.workspace.resetLayout() },
      { name: "Open Projects & Templates", cat: "Project", run: () => BS.app.openProjectsModal() },
      { name: "Viewport: Desktop (1280px)", cat: "Viewport", run: () => BS.canvas.setViewport(1280) },
      { name: "Viewport: Tablet (768px)", cat: "Viewport", run: () => BS.canvas.setViewport(768) },
      { name: "Viewport: Mobile (390px)", cat: "Viewport", run: () => BS.canvas.setViewport(390) }
    ];

    BS.PANEL_DEFS.forEach((p) => {
      items.push({ name: `Open ${p.title} panel`, cat: "Panel", run: () => BS.workspace.openPanel(p.id) });
    });
    BS.TOOL_CATEGORIES.forEach((cat) => {
      cat.items.forEach((blk) => {
        items.push({ name: `Add ${blk.name}`, cat: cat.name, tags: `${blk.tags || ""} ${blk.desc || ""}`, run: () => BS.canvas.insertBlock(blk.id) });
      });
    });
    BS.TEMPLATES.forEach((tpl) => {
      items.push({ name: `Load template: ${tpl.name}`, cat: "Template", run: () => BS.app.loadTemplate(tpl.id) });
    });

    return items;
  }

  function renderCmdResults(query) {
    const list = document.getElementById("cmd-results");
    if (!list) return;
    const q = query.trim().toLowerCase();
    const all = buildCommandItems();
    currentItems = q
      ? all.filter((i) => i.name.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q) || (i.tags || "").toLowerCase().includes(q)).slice(0, 18)
      : all.slice(0, 14);

    list.innerHTML = "";
    if (currentItems.length === 0) {
      list.innerHTML = `<p class="panel-muted" style="padding:12px;">No matching commands.</p>`;
      return;
    }

    currentItems.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item" + (idx === cmdIndex ? " is-active" : "");
      btn.setAttribute("role", "option");
      btn.innerHTML = `<span>${BS.esc(item.name)}</span><span class="cmd-item-cat">${BS.esc(item.cat)}</span>`;
      btn.addEventListener("click", () => { BS.audit.closeCommandPalette(); item.run(); });
      list.appendChild(btn);
    });
  }

  function highlightCmdItem() {
    const list = document.getElementById("cmd-results");
    if (!list) return;
    list.querySelectorAll(".cmd-item").forEach((el, idx) => {
      el.classList.toggle("is-active", idx === cmdIndex);
      if (idx === cmdIndex) el.scrollIntoView({ block: "nearest" });
    });
  }

  function performSiteAudit() {
    const root = document.getElementById("canvas-root");
    const frame = document.getElementById("canvas-frame");
    const items = [];
    let passed = 0, warnings = 0, errors = 0;

    const add = (level, title, detail, el = null) => {
      if (level === "pass") passed++;
      else if (level === "warn") warnings++;
      else errors++;
      const secId = el?.closest?.("[data-sec-id]")?.dataset?.secId || null;
      items.push({ level, title, detail, secId, el });
    };

    const t = BS.state.project.tokens || {};
    const contrast = BS.contrastRatio(t["--c-text"] || "#f4f4f6", t["--c-bg"] || "#0c0c0e");
    if (contrast >= 4.5) add("pass", "Primary text contrast passes WCAG AA", `Measured ${contrast}:1 between --c-text and --c-bg.`);
    else add("fail", "Low primary text contrast", `Measured ${contrast}:1. Target at least 4.5:1 in the Tokens panel.`);

    const imgs = root ? Array.from(root.querySelectorAll("img")) : [];
    const missingAlt = imgs.filter((img) => !img.hasAttribute("alt") || img.getAttribute("alt").trim() === "");
    if (missingAlt.length === 0) add("pass", "All images include alt text", `Checked ${imgs.length} image element${imgs.length === 1 ? "" : "s"}.`);
    else missingAlt.forEach((img) => add("fail", "Image missing alt attribute", "Add descriptive alt text in the Design inspector.", img));

    const headings = root ? Array.from(root.querySelectorAll("h1,h2,h3,h4,h5,h6")) : [];
    const h1Count = headings.filter((h) => h.tagName === "H1").length;
    if (h1Count === 1) add("pass", "Single primary H1 heading", "Document structure has exactly one top-level H1.");
    else if (h1Count === 0) add("warn", "Missing H1 heading", "Add an H1 headline to establish page hierarchy.");
    else add("warn", `Multiple H1 headings (${h1Count})`, "Prefer a single H1 per page for clear screen reader outlines.");

    let prevLevel = 1, skipped = false;
    headings.forEach((h) => {
      const lvl = Number(h.tagName[1]);
      if (lvl > prevLevel + 1) {
        skipped = true;
        add("warn", `Skipped heading level (H${prevLevel} to H${lvl})`, `Found "${h.textContent.trim().slice(0, 42)}".`, h);
      }
      prevLevel = lvl;
    });
    if (!skipped && headings.length > 0) add("pass", "Sequential heading order", "No skipped heading levels detected.");

    const origVp = BS.state.viewport;
    const widths = [390, 768, 1024, 1440];
    const overflowWidths = [];
    if (frame && root) {
      const origStyleW = frame.style.width;
      const origTier = frame.dataset.vpTier;
      for (const w of widths) {
        frame.style.width = `${w}px`;
        frame.dataset.vpTier = w <= 560 ? "mobile" : w <= 900 ? "tablet" : "desktop";
        if (root.scrollWidth > root.clientWidth + 2) overflowWidths.push(`${w}px`);
      }
      frame.style.width = origStyleW || `${origVp}px`;
      frame.dataset.vpTier = origTier;
    }

    if (overflowWidths.length === 0) add("pass", "Zero horizontal overflow across viewports", "Verified clean fit at 390px, 768px, 1024px, and 1440px.");
    else add("fail", "Horizontal overflow detected", `Overflow found at viewport width(s): ${overflowWidths.join(", ")}.`);

    return { passed, warnings, errors, contrast, items };
  }
})();
