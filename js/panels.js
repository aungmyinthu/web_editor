/* ==========================================================================
   beStudio Pro: All Workspace Panels (Tools, Layers, Assets, Tokens,
   Inspector, Motion & Cursor, Versions, and Sandboxed Extension Forge)
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  const collapsedCats = new Set();
  let toolQuery = "";
  let activeExtId = null;

  // Built-in Starter Sandboxed Extensions
  const BUILTIN_EXTENSIONS = [
    {
      id: "ext_svg_pattern",
      name: "SVG Grid Pattern Studio",
      desc: "Generate crisp geometric SVG banners and insert directly into the canvas.",
      html: `<!DOCTYPE html><html><head><style>
        body{margin:0;padding:12px;font:12px/1.45 Inter,system-ui,sans-serif;background:#141416;color:#f4f4f6;}
        label{display:block;margin:8px 0 4px;color:#9898a2;}
        input,select{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid #2a2a30;background:#1c1c20;color:#f4f4f6;}
        button{margin-top:12px;width:100%;height:32px;border-radius:9999px;border:none;background:#f4f4f6;color:#141416;font-weight:500;cursor:pointer;}
        .prev{margin-top:10px;border:1px solid #2a2a30;border-radius:10px;overflow:hidden;height:96px;}
      </style></head><body>
        <div><strong>SVG Grid Pattern Studio</strong></div>
        <label>Grid density</label><input id="step" type="range" min="16" max="64" value="32">
        <label>Accent color</label><input id="col" type="color" value="#60a5fa">
        <div class="prev" id="prev"></div>
        <button id="ins">Insert SVG banner</button>
        <script>
          function makeSvg(){
            const s=document.getElementById('step').value, c=document.getElementById('col').value;
            return '<svg viewBox="0 0 800 220" width="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="g" width="'+s+'" height="'+s+'" patternUnits="userSpaceOnUse"><path d="M '+s+' 0 L 0 0 0 '+s+'" fill="none" stroke="'+c+'" stroke-opacity="0.32" stroke-width="1"/></pattern></defs><rect width="800" height="220" fill="url(#g)"/><circle cx="400" cy="110" r="54" fill="none" stroke="'+c+'" stroke-width="1.5"/></svg>';
          }
          function upd(){ document.getElementById('prev').innerHTML = makeSvg(); }
          document.getElementById('step').oninput=upd; document.getElementById('col').oninput=upd; upd();
          document.getElementById('ins').onclick=function(){
            parent.postMessage({type:'editor:rpc',id:Date.now(),method:'host:insertHTML',params:{html:'<section class="bs-section"><div class="bs-inner w-900"><div class="bs-frame">'+makeSvg()+'</div></div></section>'}},'*');
            parent.postMessage({type:'editor:rpc',id:Date.now()+1,method:'host:notify',params:{message:'Inserted SVG pattern from Extension Forge'}},'*');
          };
        </script></body></html>`
    },
    {
      id: "ext_token_inspector",
      name: "Live Token Bridge Demo",
      desc: "Reads active theme tokens and applies accent borders via JSON-RPC.",
      html: `<!DOCTYPE html><html><head><style>
        body{margin:0;padding:12px;font:12px/1.45 Inter,system-ui,sans-serif;background:#141416;color:#f4f4f6;}
        pre{background:#0c0c0d;border:1px solid #26262a;border-radius:8px;padding:8px;overflow:auto;max-height:140px;font:11px/1.4 monospace;}
        button{margin-top:8px;width:100%;height:30px;border-radius:9999px;border:1px solid #3a3a40;background:#1c1c1f;color:#f4f4f6;cursor:pointer;}
      </style></head><body>
        <div><strong>JSON-RPC Bridge Inspector</strong></div>
        <button id="getTok">Read host:getTokens</button>
        <button id="getSel">Read host:getSelection</button>
        <button id="styleSel">Apply 1px primary border to selection</button>
        <pre id="out">Click a button to invoke host RPC...</pre>
        <script>
          window.addEventListener('message',function(e){
            if(e.data && e.data.type==='editor:rpc:result'){
              document.getElementById('out').textContent = JSON.stringify(e.data.result, null, 2);
            }
          });
          function call(method, params){ parent.postMessage({type:'editor:rpc',id:Date.now(),method,params:params||{}},'*'); }
          document.getElementById('getTok').onclick=()=>call('host:getTokens');
          document.getElementById('getSel').onclick=()=>call('host:getSelection');
          document.getElementById('styleSel').onclick=()=>call('host:updateStyle',{styles:{border:'1px solid var(--c-primary)',borderRadius:'16px'}});
        </script></body></html>`
    }
  ];

  BS.panels = {
    init() {
      BS.workspace.registerPanel("tools", renderToolsPanel);
      BS.workspace.registerPanel("layers", renderLayersPanel);
      BS.workspace.registerPanel("assets", renderAssetsPanel);
      BS.workspace.registerPanel("tokens", renderTokensPanel);
      BS.workspace.registerPanel("inspector", renderInspectorPanel);
      BS.workspace.registerPanel("motion", renderMotionPanel);
      BS.workspace.registerPanel("versions", renderVersionsPanel);
      BS.workspace.registerPanel("extensions", renderExtensionsPanel);

      initExtensionBridge();
    }
  };

  /* ------------------------------------------------------------------------
     1. Tools Panel (6 Categorized, Collapsible, Searchable, Draggable)
     ------------------------------------------------------------------------ */
  function renderToolsPanel(container) {
    container.innerHTML = `
      <div class="search-input-wrap">
        <input type="search" id="tools-search" class="field-input" placeholder="Search blocks and tools..." value="${BS.esc(toolQuery)}" aria-label="Search tools">
      </div>
      <div id="tools-cat-list"></div>
    `;

    const searchInp = container.querySelector("#tools-search");
    const listWrap = container.querySelector("#tools-cat-list");

    function renderCats() {
      const q = toolQuery.trim().toLowerCase();
      listWrap.innerHTML = "";
      let totalMatches = 0;

      BS.TOOL_CATEGORIES.forEach((cat) => {
        const items = cat.items.filter((i) =>
          !q || i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q)
        );
        if (items.length === 0) return;
        totalMatches += items.length;

        const isCollapsed = !q && collapsedCats.has(cat.id);
        const catEl = document.createElement("div");
        catEl.className = "tool-cat" + (isCollapsed ? " is-collapsed" : "");
        catEl.innerHTML = `
          <button type="button" class="tool-cat-btn" aria-expanded="${!isCollapsed}">
            <span>${BS.esc(cat.name)}</span>
            <span class="tool-cat-count mono-nums">${items.length}</span>
          </button>
          <div class="tool-cat-body"></div>
        `;

        catEl.querySelector(".tool-cat-btn").addEventListener("click", () => {
          if (collapsedCats.has(cat.id)) collapsedCats.delete(cat.id);
          else collapsedCats.add(cat.id);
          renderCats();
        });

        const body = catEl.querySelector(".tool-cat-body");
        items.forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "tool-item";
          btn.draggable = true;
          btn.innerHTML = `
            <span class="tool-item-main">
              <span class="tool-item-name">${BS.esc(item.name)}</span>
              <span class="tool-item-desc">${BS.esc(item.desc)}</span>
            </span>
            <span class="tool-add-chip">Add</span>
          `;
          btn.addEventListener("click", () => BS.canvas.insertBlock(item.id));
          btn.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("application/x-bestudio-block", item.id);
            e.dataTransfer.effectAllowed = "copy";
          });
          body.appendChild(btn);
        });

        listWrap.appendChild(catEl);
      });

      if (totalMatches === 0) {
        listWrap.innerHTML = `<p class="panel-muted">No matching tools found.</p>`;
      }
    }

    searchInp.addEventListener("input", () => {
      toolQuery = searchInp.value;
      renderCats();
    });

    renderCats();
  }

  /* ------------------------------------------------------------------------
     2. Layers Panel (Section Tree, Reorder, Visibility, Rename, Delete)
     ------------------------------------------------------------------------ */
  function renderLayersPanel(container) {
    const root = document.getElementById("canvas-root");
    const sections = root ? Array.from(root.querySelectorAll(":scope > [data-sec-id]")) : [];

    if (sections.length === 0) {
      container.innerHTML = `<p class="panel-muted">No sections on this page yet. Add a block from Tools.</p>`;
      return;
    }

    container.innerHTML = `<div class="panel-heading"><span>Page sections</span><span class="mono-nums">${sections.length}</span></div>`;
    const list = document.createElement("div");

    sections.forEach((sec) => {
      const id = sec.dataset.secId;
      const isHidden = sec.style.display === "none";
      const row = document.createElement("div");
      row.className = "layer-row" + (id === BS.state.selectedSecId ? " is-selected" : "") + (isHidden ? " is-hidden-sec" : "");
      row.draggable = true;
      row.innerHTML = `
        <span class="layer-name">${BS.esc(sec.dataset.secLabel || "Section")}</span>
        <span class="layer-tag">&lt;${sec.tagName.toLowerCase()}&gt;</span>
        <button type="button" class="icon-btn icon-btn-xs" data-lyr="vis" aria-label="${isHidden ? "Show section" : "Hide section"}" title="${isHidden ? "Show" : "Hide"}">${isHidden ? "○" : "●"}</button>
        <button type="button" class="icon-btn icon-btn-xs is-danger" data-lyr="del" aria-label="Delete section" title="Delete">×</button>
      `;

      row.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        BS.canvas.selectSection(id);
        sec.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      row.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("application/x-bestudio-layer", id);
        e.dataTransfer.effectAllowed = "move";
      });

      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData("application/x-bestudio-layer");
        if (!draggedId || draggedId === id) return;
        const moving = root.querySelector(`:scope > [data-sec-id="${CSS.escape(draggedId)}"]`);
        if (moving) {
          root.insertBefore(moving, sec);
          BS.canvas.syncHTMLFromDOM(true);
          renderLayersPanel(container);
        }
      });

      row.querySelector('[data-lyr="vis"]').addEventListener("click", () => {
        sec.style.display = sec.style.display === "none" ? "" : "none";
        BS.canvas.syncHTMLFromDOM(true);
        renderLayersPanel(container);
      });

      row.querySelector('[data-lyr="del"]').addEventListener("click", () => {
        BS.canvas.deleteSection(id);
      });

      list.appendChild(row);
    });

    container.appendChild(list);
  }

  /* ------------------------------------------------------------------------
     3. Assets & File System Panel (IndexedDB + Local Folder Sync)
     ------------------------------------------------------------------------ */
  function renderAssetsPanel(container) {
    const assets = BS.state.assets || [];
    const hasFsApi = typeof window.showDirectoryPicker === "function";

    container.innerHTML = `
      <div class="panel-section">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-upload-asset">Upload files</button>
          ${hasFsApi ? `<button type="button" class="pill-btn pill-btn-sm" id="btn-disk-sync">${BS.state.dirHandle ? "Disk synced" : "Sync local folder"}</button>` : ""}
        </div>
        <p class="panel-muted" style="margin-top:8px;">Drop images, fonts (.woff2/.ttf), audio, video, or .md files directly onto the canvas.</p>
      </div>
      <div class="asset-grid" id="assets-grid"></div>
    `;

    container.querySelector("#btn-upload-asset").addEventListener("click", () => {
      document.getElementById("asset-file-input")?.click();
    });

    const syncBtn = container.querySelector("#btn-disk-sync");
    if (syncBtn) {
      syncBtn.addEventListener("click", async () => {
        try {
          BS.state.dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
          BS.scheduleSave();
          renderAssetsPanel(container);
          BS.toast("Connected local folder for live sync");
        } catch (_) {}
      });
    }

    const grid = container.querySelector("#assets-grid");
    if (assets.length === 0) {
      grid.innerHTML = `<p class="panel-muted" style="grid-column:1/-1;">No uploaded assets yet.</p>`;
      return;
    }

    assets.forEach((asset) => {
      const card = document.createElement("div");
      card.className = "asset-card";
      const thumb = asset.kind === "image"
        ? `<img src="${asset.dataUrl}" alt="${BS.esc(asset.name)}">`
        : `<span>.${BS.esc(asset.ext || "file")}</span>`;

      card.innerHTML = `
        <div class="asset-thumb">${thumb}</div>
        <div class="asset-meta">
          <div class="asset-name" title="${BS.esc(asset.name)}">${BS.esc(asset.name)}</div>
          <div class="asset-actions">
            ${asset.kind !== "font" ? `<button type="button" class="pill-btn pill-btn-sm" data-as-ins>Insert</button>` : `<span class="layer-tag">Font</span>`}
            <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-as-del>Remove</button>
          </div>
        </div>
      `;

      card.querySelector("[data-as-ins]")?.addEventListener("click", () => BS.insertAssetToCanvas(asset));
      card.querySelector("[data-as-del]")?.addEventListener("click", async () => {
        BS.state.assets = BS.state.assets.filter((a) => a.id !== asset.id);
        await BS.vfs.del("assets", asset.id);
        renderAssetsPanel(container);
        BS.toast("Removed asset");
      });

      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     4. Design Tokens, Looks Presets & WCAG Contrast Checker Panel
     ------------------------------------------------------------------------ */
  function renderTokensPanel(container) {
    const p = BS.state.project;
    const t = p.tokens || {};
    const ratioMain = BS.contrastRatio(t["--c-text"] || "#f4f4f6", t["--c-bg"] || "#0c0c0e");
    const ratioBtn = BS.contrastRatio(t["--c-primary-ink"] || "#111113", t["--c-primary"] || "#f4f4f6");
    const grade = (r) => r >= 7 ? { lbl: `${r}:1 AAA`, cls: "is-pass" } : r >= 4.5 ? { lbl: `${r}:1 AA`, cls: "is-pass" } : { lbl: `${r}:1 Low`, cls: "is-fail" };
    const gMain = grade(ratioMain);
    const gBtn = grade(ratioBtn);

    container.innerHTML = `
      <div class="panel-section">
        <div class="panel-heading"><span>Looks presets</span></div>
        <div class="looks-grid" id="looks-grid"></div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>WCAG contrast</span></div>
        <div class="contrast-box">
          <span>Text on canvas</span>
          <span class="contrast-badge ${gMain.cls}">${gMain.lbl}</span>
        </div>
        <div class="contrast-box">
          <span>Primary button</span>
          <span class="contrast-badge ${gBtn.cls}">${gBtn.lbl}</span>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Semantic color tokens</span></div>
        ${[
          ["--c-bg", "Canvas background"],
          ["--c-surface", "Card surface"],
          ["--c-border", "Border hairline"],
          ["--c-text", "Primary text"],
          ["--c-text-muted", "Muted text"],
          ["--c-primary", "Primary accent"],
          ["--c-primary-ink", "Primary button text"]
        ].map(([k, lbl]) => `
          <div class="field-row-inline">
            <label class="field-label" for="tok-${k}">${lbl}</label>
            <div class="color-field">
              <input type="color" id="tok-${k}" class="color-swatch-input" data-tok-key="${k}" value="${toSafeHex(t[k])}">
              <span class="mono-nums" style="font-size:11px;color:var(--text-muted);width:56px;">${BS.esc(t[k] || "")}</span>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Typography &amp; geometry</span></div>
        <div class="field-row">
          <label class="field-label" for="tok-font-pair">Font pairing</label>
          <select id="tok-font-pair" class="field-select">
            ${BS.FONT_PAIRINGS.map((fp) => `<option value="${fp.id}" ${fp.id === p.fontPairing ? "selected" : ""}>${BS.esc(fp.label)}</option>`).join("")}
          </select>
        </div>
        <div class="field-row">
          <label class="field-label" for="tok-radius"><span>Card radius</span><span class="mono-nums" id="tok-rad-val">${BS.esc(t["--c-radius"] || "16px")}</span></label>
          <input type="range" id="tok-radius" class="range-input" min="0" max="28" step="2" value="${parseInt(t["--c-radius"], 10) || 16}">
        </div>
      </div>
    `;

    const looksGrid = container.querySelector("#looks-grid");
    BS.LOOKS.forEach((look) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "look-card" + (p.look === look.id ? " is-active" : "");
      btn.innerHTML = `
        <div class="look-swatches">
          <span class="look-swatch" style="background:${look.tokens["--c-bg"]}"></span>
          <span class="look-swatch" style="background:${look.tokens["--c-surface"]}"></span>
          <span class="look-swatch" style="background:${look.tokens["--c-primary"]}"></span>
        </div>
        <span class="look-name">${BS.esc(look.name)}</span>
      `;
      btn.addEventListener("click", () => {
        p.look = look.id;
        p.canvasTheme = look.theme;
        p.tokens = { ...look.tokens };
        BS.canvas.renderProject();
        BS.pushHistory("look-change");
        BS.scheduleSave();
        BS.emit("canvas-theme:change", p.canvasTheme);
        renderTokensPanel(container);
        BS.playSound("snap");
      });
      looksGrid.appendChild(btn);
    });

    container.querySelectorAll("[data-tok-key]").forEach((inp) => {
      inp.addEventListener("input", () => {
        p.tokens[inp.dataset.tokKey] = inp.value;
        BS.canvas.applyTokensAndStyles();
        BS.scheduleSave();
        renderTokensPanel(container);
      });
    });

    container.querySelector("#tok-font-pair").addEventListener("change", (e) => {
      p.fontPairing = e.target.value;
      BS.canvas.applyTokensAndStyles();
      BS.pushHistory("font-change");
      BS.scheduleSave();
    });

    container.querySelector("#tok-radius").addEventListener("input", (e) => {
      p.tokens["--c-radius"] = `${e.target.value}px`;
      container.querySelector("#tok-rad-val").textContent = p.tokens["--c-radius"];
      BS.canvas.applyTokensAndStyles();
      BS.scheduleSave();
    });
  }

  function toSafeHex(v) {
    return /^#[0-9a-fA-F]{6}$/.test(v || "") ? v : "#141416";
  }

  /* ------------------------------------------------------------------------
     5. Context-Aware Inspector Panel
     ------------------------------------------------------------------------ */
  function renderInspectorPanel(container) {
    const sec = BS.state.selectedSecId
      ? document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`)
      : null;
    const el = BS.state.selectedEl;

    if (!sec) {
      container.innerHTML = `<p class="panel-muted">Click any section or element on the canvas to inspect layout, spacing, surface role, and link or media settings.</p>`;
      return;
    }

    const inner = sec.querySelector(":scope > .bs-inner");
    const curPadY = parseInt(sec.style.paddingTop, 10) || (sec.classList.contains("bs-nav") ? 16 : 64);
    const curWidth = inner?.classList.contains("w-680") ? "w-680"
      : inner?.classList.contains("w-900") ? "w-900"
      : inner?.classList.contains("w-1280") ? "w-1280"
      : inner?.classList.contains("w-full") ? "w-full" : "default";
    const curSurface = sec.classList.contains("is-inverted") ? "is-inverted"
      : sec.classList.contains("is-surface-alt") ? "is-surface-alt"
      : sec.classList.contains("is-surface") ? "is-surface" : "default";

    const anchor = el?.closest("a");
    const img = el?.tagName === "IMG" ? el : sec.querySelector("img");

    container.innerHTML = `
      <div class="panel-section">
        <div class="panel-heading"><span>Section properties</span><span class="layer-tag">${BS.esc(sec.dataset.secType || "section")}</span></div>
        <div class="field-row">
          <label class="field-label" for="ins-label">Section name</label>
          <input type="text" id="ins-label" class="field-input" value="${BS.esc(sec.dataset.secLabel || "")}">
        </div>
        <div class="field-row">
          <label class="field-label" for="ins-surface">Surface role</label>
          <select id="ins-surface" class="field-select">
            <option value="default" ${curSurface === "default" ? "selected" : ""}>Canvas base</option>
            <option value="is-surface" ${curSurface === "is-surface" ? "selected" : ""}>Surface raised</option>
            <option value="is-surface-alt" ${curSurface === "is-surface-alt" ? "selected" : ""}>Surface alternate</option>
            <option value="is-inverted" ${curSurface === "is-inverted" ? "selected" : ""}>High-contrast inverted</option>
          </select>
        </div>
        ${inner ? `
          <div class="field-row">
            <label class="field-label" for="ins-width">Container max width</label>
            <select id="ins-width" class="field-select">
              <option value="w-680" ${curWidth === "w-680" ? "selected" : ""}>680px (Editorial)</option>
              <option value="w-900" ${curWidth === "w-900" ? "selected" : ""}>900px (Focused)</option>
              <option value="default" ${curWidth === "default" ? "selected" : ""}>1080px (Standard)</option>
              <option value="w-1280" ${curWidth === "w-1280" ? "selected" : ""}>1280px (Wide)</option>
              <option value="w-full" ${curWidth === "w-full" ? "selected" : ""}>100% (Full bleed)</option>
            </select>
          </div>
        ` : ""}
        <div class="field-row">
          <label class="field-label" for="ins-pady"><span>Vertical padding</span><span class="mono-nums" id="ins-pady-val">${curPadY}px</span></label>
          <input type="range" id="ins-pady" class="range-input" min="12" max="140" step="4" value="${curPadY}">
        </div>
      </div>

      ${anchor ? `
        <div class="panel-section">
          <div class="panel-heading"><span>Selected link / button</span></div>
          <div class="field-row">
            <label class="field-label" for="ins-href">Link URL (href)</label>
            <input type="text" id="ins-href" class="field-input mono-nums" value="${BS.esc(anchor.getAttribute("href") || "")}">
          </div>
          <div class="field-row">
            <label class="field-label" for="ins-cursor-lbl">Custom cursor label</label>
            <input type="text" id="ins-cursor-lbl" class="field-input" value="${BS.esc(anchor.getAttribute("data-cursor") || "")}" placeholder="e.g. Open">
          </div>
        </div>
      ` : ""}

      ${img ? `
        <div class="panel-section">
          <div class="panel-heading"><span>Image properties</span></div>
          <div class="field-row">
            <label class="field-label" for="ins-img-alt">Alt text (accessibility)</label>
            <input type="text" id="ins-img-alt" class="field-input" value="${BS.esc(img.getAttribute("alt") || "")}" placeholder="Describe image content">
          </div>
          <div class="field-row">
            <label class="field-label" for="ins-img-fit">Object fit</label>
            <select id="ins-img-fit" class="field-select">
              <option value="cover" ${img.style.objectFit !== "contain" ? "selected" : ""}>Cover</option>
              <option value="contain" ${img.style.objectFit === "contain" ? "selected" : ""}>Contain</option>
            </select>
          </div>
        </div>
      ` : ""}

      <div class="panel-section">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn pill-btn-sm" id="ins-dup">Duplicate section</button>
          <button type="button" class="pill-btn pill-btn-danger pill-btn-sm" id="ins-del">Delete section</button>
        </div>
      </div>
    `;

    container.querySelector("#ins-label").addEventListener("change", (e) => {
      sec.dataset.secLabel = e.target.value.trim() || "Section";
      BS.canvas.syncHTMLFromDOM(true);
      BS.canvas.selectSection(sec.dataset.secId, el);
    });

    container.querySelector("#ins-surface").addEventListener("change", (e) => {
      sec.classList.remove("is-surface", "is-surface-alt", "is-inverted");
      if (e.target.value !== "default") sec.classList.add(e.target.value);
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-width")?.addEventListener("change", (e) => {
      inner.classList.remove("w-680", "w-900", "w-1280", "w-full");
      if (e.target.value !== "default") inner.classList.add(e.target.value);
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-pady").addEventListener("input", (e) => {
      sec.style.paddingTop = `${e.target.value}px`;
      sec.style.paddingBottom = `${e.target.value}px`;
      container.querySelector("#ins-pady-val").textContent = `${e.target.value}px`;
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-href")?.addEventListener("change", (e) => {
      anchor.setAttribute("href", e.target.value.trim() || "#");
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-cursor-lbl")?.addEventListener("change", (e) => {
      const v = e.target.value.trim();
      if (v) anchor.setAttribute("data-cursor", v);
      else anchor.removeAttribute("data-cursor");
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-img-alt")?.addEventListener("change", (e) => {
      img.setAttribute("alt", e.target.value.trim());
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-img-fit")?.addEventListener("change", (e) => {
      img.style.objectFit = e.target.value;
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#ins-dup").addEventListener("click", () => BS.canvas.duplicateSection(sec.dataset.secId));
    container.querySelector("#ins-del").addEventListener("click", () => BS.canvas.deleteSection(sec.dataset.secId));
  }

  /* ------------------------------------------------------------------------
     6. Motion, Scroll-Driven Timeline & Page-Scoped Custom Cursor Panel
     ------------------------------------------------------------------------ */
  function renderMotionPanel(container) {
    const sec = BS.state.selectedSecId
      ? document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`)
      : null;
    const el = BS.state.selectedEl;
    const curMotion = sec?.getAttribute("data-motion") || "none";
    const curMag = el ? parseFloat(el.getAttribute("data-magnetic") || "0") : 0;
    const cursorCfg = BS.state.project.cursor || { mode: "none", lerp: 0.18 };

    container.innerHTML = `
      <div class="panel-section">
        <div class="panel-heading"><span>Scroll-driven animation</span></div>
        <div class="field-row">
          <label class="field-label" for="mot-scroll">Selected section preset</label>
          <select id="mot-scroll" class="field-select" ${sec ? "" : "disabled"}>
            <option value="none" ${curMotion === "none" ? "selected" : ""}>None</option>
            <option value="reveal" ${curMotion === "reveal" ? "selected" : ""}>Subtle scroll reveal</option>
            <option value="parallax" ${curMotion === "parallax" ? "selected" : ""}>Parallax frame drift</option>
          </select>
        </div>
        <p class="panel-muted">Uses native CSS animation-timeline: view() with automatic reduced-motion disablement.</p>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Magnetic pointer pull</span></div>
        <div class="field-row">
          <label class="field-label" for="mot-mag"><span>Strength on selected element</span><span class="mono-nums" id="mot-mag-val">${curMag}</span></label>
          <input type="range" id="mot-mag" class="range-input" min="0" max="0.35" step="0.05" value="${curMag}" ${el ? "" : "disabled"}>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Page-scoped custom cursor</span></div>
        <div class="field-row">
          <label class="field-label" for="cur-mode">Cursor preset (canvas &amp; export only)</label>
          <select id="cur-mode" class="field-select">
            <option value="none" ${cursorCfg.mode === "none" ? "selected" : ""}>Native OS cursor</option>
            <option value="dot-ring" ${cursorCfg.mode === "dot-ring" ? "selected" : ""}>Dot + trailing ring</option>
            <option value="label" ${cursorCfg.mode === "label" ? "selected" : ""}>Morphing label (data-cursor)</option>
            <option value="invert" ${cursorCfg.mode === "invert" ? "selected" : ""}>Difference invert</option>
          </select>
        </div>
        <div class="field-row">
          <label class="field-label" for="cur-lerp"><span>Ring follow smoothing (lerp)</span><span class="mono-nums" id="cur-lerp-val">${cursorCfg.lerp}</span></label>
          <input type="range" id="cur-lerp" class="range-input" min="0.08" max="0.35" step="0.01" value="${cursorCfg.lerp}">
        </div>
        <p class="panel-muted">Editor chrome always retains your native OS cursor. Auto-disabled on touch screens and reduced motion.</p>
      </div>
    `;

    container.querySelector("#mot-scroll")?.addEventListener("change", (e) => {
      if (!sec) return;
      if (e.target.value === "none") sec.removeAttribute("data-motion");
      else sec.setAttribute("data-motion", e.target.value);
      BS.canvas.syncHTMLFromDOM(true);
      BS.toast(`Updated section scroll motion`);
    });

    container.querySelector("#mot-mag")?.addEventListener("input", (e) => {
      if (!el) return;
      const v = parseFloat(e.target.value);
      container.querySelector("#mot-mag-val").textContent = String(v);
      if (v > 0) el.setAttribute("data-magnetic", String(v));
      else el.removeAttribute("data-magnetic");
      BS.canvas.syncHTMLFromDOM(true);
    });

    container.querySelector("#cur-mode").addEventListener("change", (e) => {
      BS.state.project.cursor = { ...cursorCfg, mode: e.target.value };
      BS.canvas.applyCursorConfig();
      BS.scheduleSave();
      BS.toast(`Cursor preset: ${e.target.value}`);
    });

    container.querySelector("#cur-lerp").addEventListener("input", (e) => {
      const val = parseFloat(e.target.value);
      BS.state.project.cursor = { ...BS.state.project.cursor, lerp: val };
      container.querySelector("#cur-lerp-val").textContent = String(val);
      BS.scheduleSave();
    });
  }

  /* ------------------------------------------------------------------------
     7. Version History & Branching Panel
     ------------------------------------------------------------------------ */
  function renderVersionsPanel(container) {
    const versions = BS.state.project.versions || [];
    container.innerHTML = `
      <div class="panel-section">
        <div class="field-row">
          <label class="field-label" for="ver-name-inp">Checkpoint label</label>
          <div style="display:flex;gap:6px;">
            <input type="text" id="ver-name-inp" class="field-input" placeholder="e.g. Before pricing update">
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-save-ver">Save snapshot</button>
          </div>
        </div>
      </div>
      <div id="versions-list"></div>
    `;

    container.querySelector("#btn-save-ver").addEventListener("click", () => {
      const inp = container.querySelector("#ver-name-inp");
      BS.createVersion(inp.value.trim());
      inp.value = "";
      renderVersionsPanel(container);
    });

    const list = container.querySelector("#versions-list");
    if (versions.length === 0) {
      list.innerHTML = `<p class="panel-muted">No saved checkpoints yet. Create a snapshot to restore or branch anytime.</p>`;
      return;
    }

    versions.forEach((v) => {
      const card = document.createElement("div");
      card.className = "version-card";
      const timeStr = new Date(v.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      card.innerHTML = `
        <div class="version-top">
          <span class="version-name">${BS.esc(v.label)}</span>
          <span class="layer-tag mono-nums">v${v.num}</span>
        </div>
        <div class="version-meta mono-nums">${timeStr} · ${v.sectionCount} sections</div>
        <div class="version-actions">
          <button type="button" class="pill-btn pill-btn-sm" data-v-act="restore">Restore</button>
          <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-v-act="branch">Duplicate as branch</button>
          <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-v-act="del">Delete</button>
        </div>
      `;

      card.querySelector('[data-v-act="restore"]').addEventListener("click", () => {
        Object.assign(BS.state.project, {
          html: v.html,
          tokens: { ...v.tokens },
          customCSS: v.customCSS,
          customJS: v.customJS,
          look: v.look,
          canvasTheme: v.canvasTheme
        });
        BS.canvas.renderProject();
        BS.pushHistory("restore-version");
        BS.scheduleSave();
        BS.toast(`Restored ${v.label}`);
      });

      card.querySelector('[data-v-act="branch"]').addEventListener("click", async () => {
        const branch = {
          ...BS.state.project,
          id: BS.uid("proj"),
          title: `${BS.state.project.title} (${v.label})`,
          html: v.html,
          tokens: { ...v.tokens },
          versions: [],
          updatedAt: Date.now()
        };
        BS.state.project = branch;
        await BS.vfs.put("projects", branch);
        BS.canvas.renderProject();
        BS.emit("project:switched", branch);
        BS.toast(`Branched into "${branch.title}"`);
      });

      card.querySelector('[data-v-act="del"]').addEventListener("click", () => {
        BS.state.project.versions = versions.filter((item) => item.id !== v.id);
        BS.scheduleSave();
        BS.emit("versions:change", BS.state.project.versions);
        renderVersionsPanel(container);
      });

      list.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     8. Sandboxed HTML Extension Forge Panel & JSON-RPC postMessage Bridge
     ------------------------------------------------------------------------ */
  BS.installExtensionHTML = async function (name, html) {
    const ext = {
      id: BS.uid("ext"),
      name: name || "Custom extension",
      desc: "User-installed sandboxed HTML extension",
      html
    };
    BS.state.extensions.unshift(ext);
    await BS.vfs.put("extensions", ext);
    activeExtId = ext.id;
    BS.workspace.refreshPanel("extensions");
    BS.toast(`Installed extension "${ext.name}"`);
  };

  function renderExtensionsPanel(container) {
    const allExts = [...(BS.state.extensions || []), ...BUILTIN_EXTENSIONS];
    if (!activeExtId && allExts.length) activeExtId = allExts[0].id;
    const current = allExts.find((e) => e.id === activeExtId) || allExts[0];

    container.innerHTML = `
      <div class="panel-section">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-install-ext">Install .html extension</button>
          <span class="layer-tag">sandbox</span>
        </div>
      </div>
      <div class="panel-section">
        <div class="field-row">
          <label class="field-label" for="ext-select">Active extension</label>
          <select id="ext-select" class="field-select">
            ${allExts.map((e) => `<option value="${e.id}" ${e.id === current?.id ? "selected" : ""}>${BS.esc(e.name)}</option>`).join("")}
          </select>
        </div>
        <p class="panel-muted">${BS.esc(current?.desc || "")}</p>
      </div>
      <div id="ext-stage"></div>
    `;

    container.querySelector("#btn-install-ext").addEventListener("click", () => {
      document.getElementById("ext-file-input")?.click();
    });

    container.querySelector("#ext-select").addEventListener("change", (e) => {
      activeExtId = e.target.value;
      renderExtensionsPanel(container);
    });

    if (current) {
      const iframe = document.createElement("iframe");
      iframe.className = "ext-iframe";
      iframe.setAttribute("sandbox", "allow-scripts allow-forms");
      iframe.setAttribute("title", current.name);
      iframe.srcdoc = current.html;
      container.querySelector("#ext-stage").appendChild(iframe);
    }
  }

  function initExtensionBridge() {
    window.addEventListener("message", async (event) => {
      const msg = event.data;
      if (!msg || msg.type !== "editor:rpc" || !msg.method) return;
      const reply = (result) => {
        try {
          event.source?.postMessage({ type: "editor:rpc:result", id: msg.id, result }, "*");
        } catch (_) {}
      };

      const { method, params = {} } = msg;
      if (method === "host:getSelection") {
        const el = BS.state.selectedEl;
        reply(el ? {
          id: BS.state.selectedSecId,
          tagName: el.tagName,
          html: el.outerHTML.slice(0, 1200),
          rect: el.getBoundingClientRect()
        } : null);
      } else if (method === "host:getTokens") {
        reply({
          theme: BS.state.project.canvasTheme,
          look: BS.state.project.look,
          tokens: BS.state.project.tokens
        });
      } else if (method === "host:insertHTML") {
        if (typeof params.html === "string") {
          // Sanitize script tags from untrusted extension HTML
          const safe = params.html.replace(/<script[\s\S]*?<\/script>/gi, "");
          BS.canvas.insertRawHTML(safe);
          reply({ inserted: true });
        }
      } else if (method === "host:updateStyle") {
        const el = BS.state.selectedEl;
        if (el && params.styles && typeof params.styles === "object") {
          Object.entries(params.styles).forEach(([k, v]) => { el.style[k] = String(v); });
          BS.canvas.syncHTMLFromDOM(true);
          reply({ updated: true });
        } else {
          reply({ updated: false });
        }
      } else if (method === "host:attachAsset") {
        if (params.name && params.dataUrl) {
          const asset = {
            id: BS.uid("asset"),
            name: String(params.name),
            ext: String(params.name).split(".").pop() || "svg",
            kind: "image",
            dataUrl: String(params.dataUrl),
            addedAt: Date.now()
          };
          BS.state.assets.unshift(asset);
          await BS.vfs.put("assets", asset);
          BS.workspace.refreshPanel("assets");
          reply({ id: asset.id });
        }
      } else if (method === "host:notify") {
        BS.toast(String(params.message || "Extension notification"));
        reply({ ok: true });
      }
    });
  }
})();
