/* ==========================================================================
   beStudio Pro: Component Library, Master Theme Guide Studio, Design Inspector
   with Custom Color Picker & SVG Icons, Layers, Assets, Motion, Versions & Ext
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});
  const collapsedCats = new Set();
  const openAccordions = new Set(["section", "spacing"]);
  let toolQuery = "";
  let toolCategoryFilter = "all";
  let linkBoxSides = false;
  let activeExtId = null;

  const CHEVRON_SVG = `<svg class="icon icon-sm ins-acc-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const EYE_ON_SVG = `<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M1.75 8s2.4-4 6.25-4 6.25 4 6.25 4-2.4 4-6.25 4-6.25-4-6.25-4z" stroke="currentColor" stroke-width="1.25"/><circle cx="8" cy="8" r="1.6" stroke="currentColor" stroke-width="1.25"/></svg>`;
  const EYE_OFF_SVG = `<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2.5 2.5l11 11M6.3 6.3A2 2 0 0 0 9.7 9.7M2.2 8.2C3.3 6.4 5.2 4.5 8 4.5c.8 0 1.6.2 2.3.5M13.8 7.8c-.8 1.4-2.6 3.7-5.8 3.7-.7 0-1.4-.1-2-.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>`;
  const TRASH_SVG = `<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 4.5h10M6 4.5V3h4v1.5M5 4.5l.6 8.5h4.8l.6-8.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const BUILTIN_EXTENSIONS = [
    {
      id: "ext_svg_pattern",
      name: "SVG Grid Pattern Studio",
      desc: "Generate crisp geometric SVG banners and insert directly into the canvas.",
      html: `<!DOCTYPE html><html><head><style>
        body{margin:0;padding:12px;font:12px/1.45 Inter,system-ui,sans-serif;background:#121214;color:#dedee2;}
        label{display:block;margin:8px 0 4px;color:#9898a2;}
        input{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid #252529;background:#18181b;color:#dedee2;}
        button{margin-top:12px;width:100%;height:30px;border-radius:9999px;border:none;background:#e4e4e7;color:#121214;font-weight:500;cursor:pointer;}
        .prev{margin-top:10px;border:1px solid #252529;border-radius:10px;overflow:hidden;height:96px;}
      </style></head><body>
        <div><strong>SVG Grid Pattern Studio</strong></div>
        <label>Grid density</label><input id="step" type="range" min="16" max="64" value="32">
        <label>Line shade</label><input id="col" type="color" value="#a1a1aa">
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
      desc: "Reads active master theme tokens and applies borders via JSON-RPC.",
      html: `<!DOCTYPE html><html><head><style>
        body{margin:0;padding:12px;font:12px/1.45 Inter,system-ui,sans-serif;background:#121214;color:#dedee2;}
        pre{background:#0c0c0d;border:1px solid #252529;border-radius:8px;padding:8px;overflow:auto;max-height:140px;font:11px/1.4 monospace;}
        button{margin-top:8px;width:100%;height:30px;border-radius:8px;border:1px solid #32323a;background:#18181b;color:#dedee2;cursor:pointer;}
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
      BS.workspace.registerPanel("tokens", (c) => this.renderMasterTheme(c, false));
      BS.workspace.registerPanel("inspector", renderInspectorPanel);
      BS.workspace.registerPanel("motion", renderMotionPanel);
      BS.workspace.registerPanel("versions", renderVersionsPanel);
      BS.workspace.registerPanel("extensions", renderExtensionsPanel);

      initExtensionBridge();
    },

    renderMasterTheme(container, isWideModal = false) {
      renderMasterThemeStudio(container, isWideModal);
    }
  };

  /* ------------------------------------------------------------------------
     1. Component Library Panel (Search, Category Filter, Recently Used, Icon Tiles)
     ------------------------------------------------------------------------ */
  function renderToolsPanel(container) {
    container.innerHTML = `
      <div class="search-input-wrap">
        <input type="text" id="tools-search" class="field-input" placeholder="Search components..." value="${BS.esc(toolQuery)}" aria-label="Search components" style="padding-right:28px;">
        <button type="button" id="tools-search-clear" class="search-clear-btn" aria-label="Clear search" ${toolQuery ? "" : "hidden"}>
          <svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
        </button>
      </div>
      <div class="cat-filter-bar" role="tablist" aria-label="Filter component category">
        <button type="button" class="cat-filter-chip ${toolCategoryFilter === "all" ? "is-active" : ""}" data-cat-filter="all">All</button>
        ${BS.TOOL_CATEGORIES.map((c) => `
          <button type="button" class="cat-filter-chip ${toolCategoryFilter === c.id ? "is-active" : ""}" data-cat-filter="${c.id}">${BS.esc(c.short || c.name)}</button>
        `).join("")}
      </div>
      <div id="tools-cat-list"></div>
    `;

    const searchInp = container.querySelector("#tools-search");
    const clearBtn = container.querySelector("#tools-search-clear");
    const listWrap = container.querySelector("#tools-cat-list");

    container.querySelectorAll("[data-cat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toolCategoryFilter = btn.dataset.catFilter;
        container.querySelectorAll("[data-cat-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderCats();
        BS.playSound("click");
      });
    });

    function makeTile(item) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-tile";
      btn.draggable = true;
      btn.title = `${item.name}: ${item.desc}. Click to add or drag onto canvas.`;
      btn.innerHTML = `
        <span class="tool-tile-icon" aria-hidden="true">${BS.BLOCK_ICONS[item.id] || BS.BLOCK_ICONS.container}</span>
        <span class="tool-tile-name">${BS.esc(item.name)}</span>
      `;
      btn.addEventListener("click", () => BS.canvas.insertBlock(item.id));
      btn.addEventListener("dragstart", (e) => {
        btn.classList.add("is-dragging");
        e.dataTransfer.setData("application/x-bestudio-block", item.id);
        e.dataTransfer.effectAllowed = "copy";
      });
      btn.addEventListener("dragend", () => btn.classList.remove("is-dragging"));
      return btn;
    }

    function renderCats() {
      const q = toolQuery.trim().toLowerCase();
      listWrap.innerHTML = "";
      let totalMatches = 0;

      if (!q && toolCategoryFilter === "all" && (BS.state.recentBlocks || []).length > 0) {
        const recItems = BS.state.recentBlocks.map((id) => BS.findBlockById(id)).filter(Boolean);
        if (recItems.length > 0) {
          const recEl = document.createElement("div");
          recEl.className = "tool-cat";
          recEl.innerHTML = `<div class="panel-heading" style="margin-bottom:5px;"><span>Recently used</span><span class="tool-cat-count mono-nums">${recItems.length}</span></div><div class="tool-tile-grid"></div>`;
          const grid = recEl.querySelector(".tool-tile-grid");
          recItems.forEach((item) => grid.appendChild(makeTile(item)));
          listWrap.appendChild(recEl);
        }
      }

      BS.TOOL_CATEGORIES.forEach((cat) => {
        if (toolCategoryFilter !== "all" && cat.id !== toolCategoryFilter) return;
        const items = cat.items.filter((i) => !q || `${i.name} ${i.desc} ${i.tags || ""} ${cat.name}`.toLowerCase().includes(q));
        if (items.length === 0) return;
        totalMatches += items.length;

        const isCollapsed = !q && toolCategoryFilter === "all" && collapsedCats.has(cat.id);
        const catEl = document.createElement("div");
        catEl.className = "tool-cat" + (isCollapsed ? " is-collapsed" : "");
        catEl.innerHTML = `
          <button type="button" class="tool-cat-btn" aria-expanded="${!isCollapsed}">
            <span>${BS.esc(cat.name)}</span>
            <span class="tool-cat-count mono-nums">${items.length}</span>
          </button>
          <div class="tool-tile-grid"></div>
        `;
        catEl.querySelector(".tool-cat-btn").addEventListener("click", () => {
          if (collapsedCats.has(cat.id)) collapsedCats.delete(cat.id);
          else collapsedCats.add(cat.id);
          renderCats();
        });
        const grid = catEl.querySelector(".tool-tile-grid");
        items.forEach((item) => grid.appendChild(makeTile(item)));
        listWrap.appendChild(catEl);
      });

      if (totalMatches === 0) {
        listWrap.innerHTML = `
          <div class="empty-state-box">
            <p style="margin:0 0 6px;color:var(--text);font-weight:500;">No matching components</p>
            <p class="panel-muted" style="margin-bottom:10px;">Try searching for hero, split, form, pricing, or table.</p>
            <button type="button" class="pill-btn pill-btn-sm" id="btn-reset-tool-search">Clear search</button>
          </div>
        `;
        listWrap.querySelector("#btn-reset-tool-search").addEventListener("click", () => {
          toolQuery = "";
          toolCategoryFilter = "all";
          renderToolsPanel(container);
        });
      }
    }

    searchInp.addEventListener("input", () => { toolQuery = searchInp.value; clearBtn.hidden = !toolQuery; renderCats(); });
    clearBtn.addEventListener("click", () => { toolQuery = ""; searchInp.value = ""; clearBtn.hidden = true; searchInp.focus(); renderCats(); });
    renderCats();
  }

  /* ------------------------------------------------------------------------
     2. Layers Panel (With Crisp SVG Eye & Trash Icons)
     ------------------------------------------------------------------------ */
  function renderLayersPanel(container) {
    const root = document.getElementById("canvas-root");
    const sections = root ? Array.from(root.querySelectorAll(":scope > [data-sec-id]")) : [];

    if (sections.length === 0) {
      container.innerHTML = `<div class="empty-state-box"><p class="panel-muted">No sections on this page yet. Right-click or use Components to add one.</p></div>`;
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
        <button type="button" class="icon-btn icon-btn-xs" data-lyr="vis" aria-label="${isHidden ? "Show section" : "Hide section"}" title="${isHidden ? "Show section" : "Hide section"}">${isHidden ? EYE_OFF_SVG : EYE_ON_SVG}</button>
        <button type="button" class="icon-btn icon-btn-xs is-danger" data-lyr="del" aria-label="Delete section" title="Delete section">${TRASH_SVG}</button>
      `;

      row.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        BS.canvas.selectSection(id);
        sec.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("application/x-bestudio-layer", id); e.dataTransfer.effectAllowed = "move"; });
      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData("application/x-bestudio-layer");
        if (!draggedId || draggedId === id) return;
        const moving = root.querySelector(`:scope > [data-sec-id="${CSS.escape(draggedId)}"]`);
        if (moving) { root.insertBefore(moving, sec); BS.canvas.syncHTMLFromDOM(true); renderLayersPanel(container); }
      });

      row.querySelector('[data-lyr="vis"]').addEventListener("click", () => {
        sec.style.display = sec.style.display === "none" ? "" : "none";
        BS.canvas.syncHTMLFromDOM(true);
        renderLayersPanel(container);
      });
      row.querySelector('[data-lyr="del"]').addEventListener("click", () => BS.canvas.deleteSection(id));
      list.appendChild(row);
    });

    container.appendChild(list);
  }

  /* ------------------------------------------------------------------------
     3. Assets & Built-In Image Library Panel + Reusable Image Library Modal
     ------------------------------------------------------------------------ */
  BS.openImageLibrary = function (onSelect) {
    const modal = document.getElementById("image-library-modal");
    const body = document.getElementById("image-library-modal-body");
    if (!modal || !body) return;
    modal.hidden = false;

    const uploadedImgs = (BS.state.assets || []).filter((a) => a.kind === "image");
    const curated = BS.IMAGE_LIBRARY || [];

    body.innerHTML = `
      <div class="img-lib-dropzone" id="img-lib-dropzone" role="button" tabindex="0">
        <svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 10.5V3M4.75 6L8 2.75 11.25 6M2.75 12.75h10.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="img-lib-dropzone-title">Click to upload photo from computer or drag &amp; drop here</span>
        <span class="img-lib-dropzone-sub">PNG, JPG, WebP, GIF, SVG · applies directly to your page</span>
        <input type="file" id="img-lib-file-input" accept="image/*,.svg" hidden>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Or paste image URL</span></div>
        <div style="display:flex;gap:6px;">
          <input type="url" id="img-lib-url" class="field-input" placeholder="https://images.example.com/photo.jpg" aria-label="Custom image URL">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="img-lib-use-url">Use URL</button>
        </div>
      </div>

      ${uploadedImgs.length ? `
        <div class="panel-section">
          <div class="panel-heading"><span>Your uploaded images (${uploadedImgs.length})</span></div>
          <div class="img-lib-grid">
            ${uploadedImgs.map((a) => `
              <button type="button" class="img-lib-card" data-pick-src="${BS.esc(a.dataUrl)}" data-pick-alt="${BS.esc(a.name)}">
                <div class="img-lib-thumb"><img src="${a.dataUrl}" alt="${BS.esc(a.name)}"></div>
                <div class="img-lib-label">${BS.esc(a.name)}</div>
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="panel-section">
        <div class="panel-heading"><span>Curated image library (${curated.length})</span></div>
        <div class="img-lib-grid">
          ${curated.map((item) => `
            <button type="button" class="img-lib-card" data-pick-src="${BS.esc(item.url)}" data-pick-alt="${BS.esc(item.name)}">
              <div class="img-lib-thumb"><img src="${item.url}" alt="${BS.esc(item.name)}"></div>
              <div class="img-lib-label">${BS.esc(item.name)}</div>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    const dropzone = body.querySelector("#img-lib-dropzone");
    const fileInp = body.querySelector("#img-lib-file-input");
    const handlePickedFile = async (file) => {
      if (!file) return;
      const asset = await BS.saveUploadedMediaAsset(file);
      if (!asset) return;
      modal.hidden = true;
      onSelect(asset.dataUrl, asset.name.replace(/\.[^.]+$/, ""));
    };
    dropzone?.addEventListener("click", () => fileInp?.click());
    dropzone?.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInp?.click(); } });
    fileInp?.addEventListener("change", () => { if (fileInp.files?.[0]) handlePickedFile(fileInp.files[0]); });
    dropzone?.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("is-dragover"); });
    dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone?.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      const file = e.dataTransfer?.files?.[0];
      if (file) handlePickedFile(file);
    });
    body.querySelector("#img-lib-use-url").addEventListener("click", () => {
      const url = body.querySelector("#img-lib-url").value.trim();
      if (!url) return;
      modal.hidden = true;
      onSelect(url, "Custom image");
    });
    body.querySelectorAll("[data-pick-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modal.hidden = true;
        onSelect(btn.dataset.pickSrc, btn.dataset.pickAlt);
      });
    });
  };

  function renderAssetsPanel(container) {
    const assets = BS.state.assets || [];
    const curated = BS.IMAGE_LIBRARY || [];
    const hasFsApi = typeof window.showDirectoryPicker === "function";

    container.innerHTML = `
      <div class="panel-section">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-upload-asset">Upload files</button>
          <button type="button" class="pill-btn pill-btn-sm" id="btn-open-img-lib">Image library</button>
          ${hasFsApi ? `<button type="button" class="pill-btn pill-btn-sm" id="btn-disk-sync">${BS.state.dirHandle ? "Disk synced" : "Sync folder"}</button>` : ""}
        </div>
        <p class="panel-muted" style="margin-top:8px;">Drop images, fonts (.woff2/.ttf), audio, video, or .md files directly onto the canvas.</p>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Curated image library</span><span class="mono-nums">${curated.length}</span></div>
        <div class="asset-grid" id="curated-img-grid">
          ${curated.map((item) => `
            <div class="asset-card">
              <div class="asset-thumb"><img src="${item.url}" alt="${BS.esc(item.name)}"></div>
              <div class="asset-meta">
                <div class="asset-name" title="${BS.esc(item.name)}">${BS.esc(item.name)}</div>
                <div class="asset-actions">
                  <button type="button" class="pill-btn pill-btn-sm" data-cur-ins="${BS.esc(item.id)}">Insert</button>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-heading"><span>Uploaded files</span><span class="mono-nums">${assets.length}</span></div>
        <div class="asset-grid" id="assets-grid"></div>
      </div>
    `;

    container.querySelector("#btn-upload-asset").addEventListener("click", () => document.getElementById("asset-file-input")?.click());
    container.querySelector("#btn-open-img-lib").addEventListener("click", () => {
      BS.openImageLibrary((src, alt) => {
        BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="figure" data-sec-label="${BS.esc(alt)}" data-col-span="12"><div class="bs-inner w-900"><figure style="margin:0;"><div class="bs-media-box"><img src="${src}" alt="${BS.esc(alt)}"></div><figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">${BS.esc(alt)}</figcaption></figure></div></section>`);
      });
    });
    container.querySelectorAll("[data-cur-ins]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = curated.find((c) => c.id === btn.dataset.curIns);
        if (!item) return;
        BS.canvas.insertRawHTML(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="figure" data-sec-label="${BS.esc(item.name)}" data-col-span="12"><div class="bs-inner w-900"><figure style="margin:0;"><div class="bs-media-box"><img src="${item.url}" alt="${BS.esc(item.name)}"></div><figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">${BS.esc(item.name)}</figcaption></figure></div></section>`);
      });
    });
    container.querySelector("#btn-disk-sync")?.addEventListener("click", async () => {
      try {
        BS.state.dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
        BS.scheduleSave();
        renderAssetsPanel(container);
        BS.toast("Connected local folder for live sync");
      } catch (_) {}
    });

    const grid = container.querySelector("#assets-grid");
    if (assets.length === 0) {
      grid.innerHTML = `<div class="empty-state-box" style="grid-column:1/-1;"><p class="panel-muted">No uploaded files yet.</p></div>`;
      return;
    }

    assets.forEach((asset) => {
      const card = document.createElement("div");
      card.className = "asset-card";
      const thumb = asset.kind === "image" ? `<img src="${asset.dataUrl}" alt="${BS.esc(asset.name)}">` : `<span>.${BS.esc(asset.ext || "file")}</span>`;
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
     4. Master Webpage Theme Guide Studio (Palette + Fonts + Scale + Spacing)
     Drives every tool picker across the editor & live website!
     ------------------------------------------------------------------------ */
  function renderMasterThemeStudio(container, isWideModal) {
    const p = BS.state.project;
    const t = p.tokens || {};
    const mg = (p.masterGuide = p.masterGuide || {
      displayFont: "Plus Jakarta Sans", bodyFont: "Inter", monoFont: "JetBrains Mono",
      baseSize: 16, lineHeight: 1.6, sectionPadY: 64, containerWidth: 1080
    });
    const customPal = (p.customPalette = p.customPalette || []);
    const availFonts = BS.getAvailableFonts();

    const ratioMain = BS.contrastRatio(t["--c-text"] || "#e4e4e7", t["--c-bg"] || "#0c0c0e");
    const ratioBtn = BS.contrastRatio(t["--c-primary-ink"] || "#111113", t["--c-primary"] || "#e4e4e7");
    const grade = (r) => r >= 7 ? { lbl: `${r}:1 AAA`, cls: "is-pass" } : r >= 4.5 ? { lbl: `${r}:1 AA`, cls: "is-pass" } : { lbl: `${r}:1 Low`, cls: "is-fail" };
    const gMain = grade(ratioMain);
    const gBtn = grade(ratioBtn);

    const paletteHtml = `
      <div class="${isWideModal ? "master-card" : "panel-section"}">
        <div class="panel-heading"><span>Master color palette</span></div>
        <p class="panel-muted" style="margin-bottom:10px;">Every color swatch below appears inside all tool pickers as your website's shared guide.</p>
        ${[
          ["--c-bg", "Canvas background"],
          ["--c-surface", "Card surface"],
          ["--c-surface-alt", "Surface alternate"],
          ["--c-border", "Border hairline"],
          ["--c-text", "Primary text"],
          ["--c-text-muted", "Muted text"],
          ["--c-primary", "Primary accent"],
          ["--c-primary-ink", "Primary button text"]
        ].map(([k, lbl]) => `
          <div class="field-row-inline">
            <span class="field-label">${lbl}</span>
            <span data-mt-color="${k}">${BS.colorPicker.makeTrigger(t[k] || "#18181b", lbl)}</span>
          </div>
        `).join("")}

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
          <div class="panel-heading"><span>Custom brand swatches</span><button type="button" class="pill-btn pill-btn-sm" id="mt-add-swatch">Add swatch</button></div>
          <div id="mt-custom-swatches">
            ${customPal.length === 0 ? `<p class="panel-muted">Add custom brand colors to reuse across sections and typography.</p>` : customPal.map((sw, idx) => `
              <div class="field-row-inline">
                <input type="text" class="field-input" style="height:26px;width:110px;" data-csw-name="${idx}" value="${BS.esc(sw.name)}" aria-label="Swatch name">
                <div style="display:flex;align-items:center;gap:4px;">
                  <span data-csw-pick="${idx}">${BS.colorPicker.makeTrigger(sw.value, sw.name)}</span>
                  <button type="button" class="icon-btn icon-btn-xs is-danger" data-csw-del="${idx}" aria-label="Delete swatch">${TRASH_SVG}</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
          <div class="panel-heading"><span>WCAG contrast</span></div>
          <div class="contrast-box"><span>Text on canvas</span><span class="contrast-badge ${gMain.cls}">${gMain.lbl}</span></div>
          <div class="contrast-box"><span>Primary button</span><span class="contrast-badge ${gBtn.cls}">${gBtn.lbl}</span></div>
        </div>
      </div>
    `;

    const typoAndScaleHtml = `
      <div class="${isWideModal ? "master-card" : "panel-section"}">
        <div class="panel-heading"><span>Master typography &amp; Google Fonts</span></div>
        <div class="field-row">
          <label class="field-label" for="mt-gfont-inp">Load any Google Font into library</label>
          <div style="display:flex;gap:5px;">
            <input type="text" id="mt-gfont-inp" class="field-input" placeholder="e.g. Instrument Serif, Outfit, Lora">
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="mt-gfont-btn">Load</button>
          </div>
          <div class="gfont-chips">
            ${["Instrument Serif", "DM Sans", "Space Grotesk", "Newsreader", "Fraunces"].map((f) =>
              `<button type="button" class="gfont-chip" data-mt-qgfont="${f}">${f}</button>`
            ).join("")}
          </div>
        </div>

        <div class="field-row">
          <label class="field-label" for="mt-font-display">Display / Heading font</label>
          <select id="mt-font-display" class="field-select">
            ${availFonts.map((f) => `<option value="${BS.esc(f)}" ${mg.displayFont === f ? "selected" : ""}>${BS.esc(f)}</option>`).join("")}
          </select>
        </div>
        <div class="field-row">
          <label class="field-label" for="mt-font-body">Body font</label>
          <select id="mt-font-body" class="field-select">
            ${availFonts.map((f) => `<option value="${BS.esc(f)}" ${mg.bodyFont === f ? "selected" : ""}>${BS.esc(f)}</option>`).join("")}
          </select>
        </div>
        <div class="field-row">
          <label class="field-label" for="mt-font-mono">Monospace font</label>
          <select id="mt-font-mono" class="field-select">
            ${availFonts.map((f) => `<option value="${BS.esc(f)}" ${mg.monoFont === f ? "selected" : ""}>${BS.esc(f)}</option>`).join("")}
          </select>
        </div>

        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="mt-base-size">Base size (px)</label>
            <input type="number" id="mt-base-size" class="field-input mono-nums" value="${mg.baseSize || 16}" min="12" max="24">
          </div>
          <div class="field-row">
            <label class="field-label" for="mt-lh">Line height</label>
            <input type="number" id="mt-lh" class="field-input mono-nums" value="${mg.lineHeight || 1.6}" min="1.1" max="2.2" step="0.05">
          </div>
        </div>

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
          <div class="panel-heading"><span>Master geometry &amp; looks</span></div>
          <div class="field-grid-2">
            <div class="field-row">
              <label class="field-label" for="mt-pad">Section pad Y (px)</label>
              <input type="number" id="mt-pad" class="field-input mono-nums" value="${mg.sectionPadY ?? 64}" min="16" max="140" step="4">
            </div>
            <div class="field-row">
              <label class="field-label" for="mt-maxw">Container max (px)</label>
              <input type="number" id="mt-maxw" class="field-input mono-nums" value="${mg.containerWidth || 1080}" min="680" max="1440" step="20">
            </div>
          </div>
          <div class="field-row" style="margin-top:6px;">
            <label class="field-label" for="mt-radius"><span>Global corner radius</span><span class="mono-nums" id="mt-rad-val">${BS.esc(t["--c-radius"] || "16px")}</span></label>
            <input type="range" id="mt-radius" class="range-input" min="0" max="28" step="1" value="${parseInt(t["--c-radius"], 10) || 16}">
          </div>
          <div class="panel-heading" style="margin-top:12px;">
            <span>Preset color palette library (${BS.LOOKS.length})</span>
          </div>
          <div class="looks-grid" id="looks-grid" style="margin-top:6px;"></div>
        </div>
      </div>
    `;

    container.innerHTML = isWideModal
      ? `<div class="master-theme-grid">${paletteHtml}${typoAndScaleHtml}</div>`
      : `${paletteHtml}${typoAndScaleHtml}`;

    const syncAll = () => {
      BS.canvas.applyTokensAndStyles();
      BS.scheduleSave();
      BS.workspace.refreshPanel("tokens");
    };

    // Custom Color Picker for all Master Palette tokens
    container.querySelectorAll("[data-mt-color]").forEach((wrap) => {
      const key = wrap.dataset.mtColor;
      wrap.querySelector(".swatch-trigger")?.addEventListener("click", (e) => {
        BS.colorPicker.open(e.currentTarget, t[key] || "#18181b", (col) => {
          t[key] = col;
          BS.canvas.applyTokensAndStyles();
          BS.scheduleSave();
          wrap.innerHTML = BS.colorPicker.makeTrigger(col, key);
          renderMasterThemeStudio(container, isWideModal);
        });
      });
    });

    container.querySelector("#mt-add-swatch").addEventListener("click", () => {
      const n = customPal.length + 1;
      customPal.push({ name: `Brand ${n}`, token: `--c-brand-${n}`, value: "#94a3b8" });
      syncAll();
      renderMasterThemeStudio(container, isWideModal);
    });

    container.querySelectorAll("[data-csw-name]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const idx = Number(inp.dataset.cswName);
        if (customPal[idx]) { customPal[idx].name = inp.value.trim() || `Brand ${idx + 1}`; syncAll(); }
      });
    });

    container.querySelectorAll("[data-csw-pick]").forEach((wrap) => {
      const idx = Number(wrap.dataset.cswPick);
      wrap.querySelector(".swatch-trigger")?.addEventListener("click", (e) => {
        BS.colorPicker.open(e.currentTarget, customPal[idx].value, (col) => {
          customPal[idx].value = col;
          syncAll();
          renderMasterThemeStudio(container, isWideModal);
        });
      });
    });

    container.querySelectorAll("[data-csw-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        customPal.splice(Number(btn.dataset.cswDel), 1);
        syncAll();
        renderMasterThemeStudio(container, isWideModal);
      });
    });

    // Google Font loader in Master Theme
    function loadGFont(name) {
      const clean = BS.loadGoogleFont(name, true);
      if (!clean) return;
      renderMasterThemeStudio(container, isWideModal);
      BS.workspace.refreshPanel("format");
      BS.toast(`Added "${clean}" to font library`);
    }
    container.querySelector("#mt-gfont-btn").addEventListener("click", () => loadGFont(container.querySelector("#mt-gfont-inp").value));
    container.querySelector("#mt-gfont-inp").addEventListener("keydown", (e) => { if (e.key === "Enter") loadGFont(e.target.value); });
    container.querySelectorAll("[data-mt-qgfont]").forEach((b) => b.addEventListener("click", () => loadGFont(b.dataset.mtQgfont)));

    container.querySelector("#mt-font-display").addEventListener("change", (e) => { mg.displayFont = e.target.value; syncAll(); });
    container.querySelector("#mt-font-body").addEventListener("change", (e) => { mg.bodyFont = e.target.value; syncAll(); });
    container.querySelector("#mt-font-mono").addEventListener("change", (e) => { mg.monoFont = e.target.value; syncAll(); });
    container.querySelector("#mt-base-size").addEventListener("input", (e) => { mg.baseSize = Number(e.target.value) || 16; syncAll(); });
    container.querySelector("#mt-lh").addEventListener("input", (e) => { mg.lineHeight = Number(e.target.value) || 1.6; syncAll(); });
    container.querySelector("#mt-pad").addEventListener("input", (e) => { mg.sectionPadY = Number(e.target.value) || 64; syncAll(); });
    container.querySelector("#mt-maxw").addEventListener("input", (e) => { mg.containerWidth = Number(e.target.value) || 1080; syncAll(); });
    container.querySelector("#mt-radius").addEventListener("input", (e) => {
      t["--c-radius"] = `${e.target.value}px`;
      container.querySelector("#mt-rad-val").textContent = t["--c-radius"];
      BS.canvas.applyTokensAndStyles();
    });
    container.querySelector("#mt-radius").addEventListener("change", () => BS.scheduleSave());

    const looksGrid = container.querySelector("#looks-grid");
    BS.LOOKS.forEach((look) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "look-card" + (p.look === look.id ? " is-active" : "");
      btn.innerHTML = `
        <div class="look-swatches">
          <span class="look-swatch" style="background:${look.tokens["--c-bg"]}"></span>
          <span class="look-swatch" style="background:${look.tokens["--c-surface"]}"></span>
          <span class="look-swatch" style="background:${look.tokens["--c-border"]}"></span>
          <span class="look-swatch" style="background:${look.tokens["--c-primary"]}"></span>
        </div>
        <span class="look-name">${BS.esc(look.name)}</span>
      `;
      btn.addEventListener("click", () => {
        BS.applyLook(look.id);
        renderMasterThemeStudio(container, isWideModal);
      });
      looksGrid.appendChild(btn);
    });
  }

  function parseUnitVal(raw, fallbackUnit = "px") {
    if (!raw || raw === "auto" || raw === "none") return { num: "", unit: "auto" };
    const m = String(raw).trim().match(/^(-?\d*\.?\d+)(px|%|rem|vh|ch)?$/);
    if (!m) return { num: "", unit: fallbackUnit };
    return { num: m[1], unit: m[2] || fallbackUnit };
  }

  /* ------------------------------------------------------------------------
     5. Design Inspector (7 Accordion Groups + Visual Box Model + Custom Color Picker)
     ------------------------------------------------------------------------ */
  function renderInspectorPanel(container) {
    const sec = BS.state.selectedSecId
      ? document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`)
      : null;
    const el = BS.state.selectedEl;

    if (!sec || !el) {
      container.innerHTML = `
        <div class="empty-state-box">
          <p style="margin:0 0 6px;color:var(--text);font-weight:500;">No element selected</p>
          <p class="panel-muted">Click any section or element on the canvas to inspect layout, box model, typography, and appearance.</p>
        </div>
      `;
      return;
    }

    const isNested = el !== sec;
    const cs = window.getComputedStyle(el);
    const inner = sec.querySelector(":scope > .bs-inner");
    const curWidth = inner?.classList.contains("w-680") ? "w-680"
      : inner?.classList.contains("w-900") ? "w-900"
      : inner?.classList.contains("w-1280") ? "w-1280"
      : inner?.classList.contains("w-full") ? "w-full" : "default";
    const curSurface = sec.classList.contains("is-inverted") ? "is-inverted"
      : sec.classList.contains("is-surface-alt") ? "is-surface-alt"
      : sec.classList.contains("is-surface") ? "is-surface" : "default";

    const anchor = el.closest("a");
    const mediaTarget = BS.canvas.resolveMediaTarget ? BS.canvas.resolveMediaTarget(el) : (el.tagName === "IMG" ? el : sec.querySelector("img"));
    const img = (mediaTarget && mediaTarget.tagName === "IMG") ? mediaTarget : (el.tagName === "IMG" ? el : sec.querySelector("img"));
    const chartEl = el.closest("[data-evil-chart]") || sec.querySelector("[data-evil-chart]");
    const adjCols = sec.querySelector("[data-adjustable-cols]");
    const curColSpan = sec.getAttribute("data-col-span") || "12";
    const numPx = (val) => { const n = parseInt(val, 10); return isNaN(n) ? 0 : n; };
    const mt = numPx(el.style.marginTop || cs.marginTop), mr = numPx(el.style.marginRight || cs.marginRight);
    const mb = numPx(el.style.marginBottom || cs.marginBottom), ml = numPx(el.style.marginLeft || cs.marginLeft);
    const pt = numPx(el.style.paddingTop || cs.paddingTop), pr = numPx(el.style.paddingRight || cs.paddingRight);
    const pb = numPx(el.style.paddingBottom || cs.paddingBottom), pl = numPx(el.style.paddingLeft || cs.paddingLeft);

    const wParsed = parseUnitVal(el.style.width), mwParsed = parseUnitVal(el.style.maxWidth), mhParsed = parseUnitVal(el.style.minHeight);
    const curRad = numPx(el.style.borderRadius || cs.borderRadius);
    const curOpacity = Math.round((parseFloat(el.style.opacity || cs.opacity || "1")) * 100);
    const curBlur = (() => { const m = (el.style.filter || "").match(/blur\((\d+)px\)/); return m ? Number(m[1]) : 0; })();
    const curHover = el.getAttribute("data-hover") || "none";
    const curDisplay = el.style.display || "";
    const accAttr = (id) => openAccordions.has(id) ? "open" : "";

    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:9px;">
        <div style="display:flex;align-items:center;gap:6px;min-width:0;">
          <span class="layer-tag">&lt;${el.tagName.toLowerCase()}&gt;</span>
          <span style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${BS.esc(sec.dataset.secLabel || "Section")}</span>
        </div>
        ${isNested ? `<button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" id="ins-sel-parent">Parent</button>` : ""}
      </div>

      <details class="ins-accordion" data-acc="section" ${accAttr("section")}>
        <summary class="ins-acc-summary"><span>Section &amp; visibility</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="field-row">
            <label class="field-label" for="ins-label">Section name</label>
            <input type="text" id="ins-label" class="field-input" value="${BS.esc(sec.dataset.secLabel || "")}">
          </div>
          <div class="field-row">
            <label class="field-label" for="ins-col-span">Page column width (12-col grid)</label>
            <select id="ins-col-span" class="field-select">
              <option value="12" ${curColSpan === "12" ? "selected" : ""}>Full row (12 / 12 cols · 100%)</option>
              <option value="9" ${curColSpan === "9" ? "selected" : ""}>Three-quarters (9 / 12 cols · 75%)</option>
              <option value="8" ${curColSpan === "8" ? "selected" : ""}>Two-thirds (8 / 12 cols · 66%)</option>
              <option value="6" ${curColSpan === "6" ? "selected" : ""}>Half row (6 / 12 cols · 2 per row)</option>
              <option value="4" ${curColSpan === "4" ? "selected" : ""}>One-third (4 / 12 cols · 3 per row)</option>
              <option value="3" ${curColSpan === "3" ? "selected" : ""}>Quarter (3 / 12 cols · 4 per row)</option>
            </select>
          </div>
          ${adjCols ? `
            <div class="field-row" style="padding-top:8px;border-top:1px solid var(--border);">
              <span class="field-label">Adjustable inner columns</span>
              <div class="segmented" style="width:100%;justify-content:space-between;">
                ${[1, 2, 3, 4].map((n) => `<button type="button" class="segmented-btn ${adjCols.children.length === n ? "is-active" : ""}" data-adj-count="${n}">${n} col${n > 1 ? "s" : ""}</button>`).join("")}
              </div>
            </div>
            <div class="field-row">
              <label class="field-label" for="ins-adj-ratio">Column ratio preset</label>
              <select id="ins-adj-ratio" class="field-select">
                <option value="equal">Equal widths</option>
                <option value="1.5fr 1fr">60 / 40 split</option>
                <option value="1fr 1.5fr">40 / 60 split</option>
                <option value="1fr 2fr 1fr">25 / 50 / 25 focus</option>
                <option value="2fr 1fr">67 / 33 wide</option>
              </select>
            </div>
          ` : ""}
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
                <option value="default" ${curWidth === "default" ? "selected" : ""}>Master default</option>
                <option value="w-1280" ${curWidth === "w-1280" ? "selected" : ""}>1280px (Wide)</option>
                <option value="w-full" ${curWidth === "w-full" ? "selected" : ""}>100% (Full bleed)</option>
              </select>
            </div>
          ` : ""}
          <div class="field-row">
            <label class="checkbox-row"><input type="checkbox" id="ins-fullheight" ${sec.classList.contains("is-fullheight") ? "checked" : ""}><span>Full viewport height (100vh slide)</span></label>
          </div>
          <div class="field-row">
            <span class="field-label">Hide on breakpoint</span>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;">
              <label class="checkbox-row"><input type="checkbox" id="ins-hide-d" ${sec.getAttribute("data-hide-desktop") === "true" ? "checked" : ""}><span>Desktop</span></label>
              <label class="checkbox-row"><input type="checkbox" id="ins-hide-t" ${sec.getAttribute("data-hide-tablet") === "true" ? "checked" : ""}><span>Tablet</span></label>
              <label class="checkbox-row"><input type="checkbox" id="ins-hide-m" ${sec.getAttribute("data-hide-mobile") === "true" ? "checked" : ""}><span>Mobile</span></label>
            </div>
          </div>
          ${anchor ? `<div class="field-row" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><label class="field-label" for="ins-href">Link URL</label><input type="text" id="ins-href" class="field-input mono-nums" value="${BS.esc(anchor.getAttribute("href") || "")}"></div>` : ""}
          ${(mediaTarget || img) ? `
            <div class="field-row" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
              <span class="field-label">Direct media</span>
              <div style="display:flex;gap:6px;margin-top:4px;">
                <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="ins-upload-media" style="flex:1;">Upload file</button>
                <button type="button" class="pill-btn pill-btn-sm" id="ins-swap-img" style="flex:1;">Image library</button>
              </div>
            </div>
            ${img ? `
              <div class="field-row"><label class="field-label" for="ins-img-alt">Image alt text</label><input type="text" id="ins-img-alt" class="field-input" value="${BS.esc(img.getAttribute("alt") || "")}"></div>
              <div class="field-row"><label class="field-label" for="ins-img-fit">Object fit</label><select id="ins-img-fit" class="field-select"><option value="cover" ${img.style.objectFit !== "contain" ? "selected" : ""}>Cover</option><option value="contain" ${img.style.objectFit === "contain" ? "selected" : ""}>Contain</option></select></div>
            ` : ""}
          ` : ""}
          <div id="ins-chart-slot"></div>
        </div>
      </details>

      <details class="ins-accordion" data-acc="layout" ${accAttr("layout")}>
        <summary class="ins-acc-summary"><span>Layout</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="field-row-inline"><span class="field-label">Display &amp; flow</span><button type="button" class="reset-link-btn" data-reset="layout">Reset</button></div>
          <div class="field-grid-2">
            <div class="field-row"><label class="field-label" for="ins-display">Display</label><select id="ins-display" class="field-select"><option value="" ${!curDisplay ? "selected" : ""}>Default</option><option value="block" ${curDisplay === "block" ? "selected" : ""}>Block</option><option value="flex" ${curDisplay === "flex" ? "selected" : ""}>Flex</option><option value="grid" ${curDisplay === "grid" ? "selected" : ""}>Grid</option><option value="inline-flex" ${curDisplay === "inline-flex" ? "selected" : ""}>Inline flex</option></select></div>
            <div class="field-row"><label class="field-label" for="ins-dir">Direction</label><select id="ins-dir" class="field-select"><option value="">Default</option><option value="row" ${el.style.flexDirection === "row" ? "selected" : ""}>Row</option><option value="column" ${el.style.flexDirection === "column" ? "selected" : ""}>Column</option></select></div>
          </div>
          <div class="field-grid-2" style="margin-top:8px;">
            <div class="field-row"><label class="field-label" for="ins-align">Align</label><select id="ins-align" class="field-select"><option value="">Default</option><option value="flex-start" ${el.style.alignItems === "flex-start" ? "selected" : ""}>Start</option><option value="center" ${el.style.alignItems === "center" ? "selected" : ""}>Center</option><option value="flex-end" ${el.style.alignItems === "flex-end" ? "selected" : ""}>End</option><option value="stretch" ${el.style.alignItems === "stretch" ? "selected" : ""}>Stretch</option></select></div>
            <div class="field-row"><label class="field-label" for="ins-justify">Justify</label><select id="ins-justify" class="field-select"><option value="">Default</option><option value="flex-start" ${el.style.justifyContent === "flex-start" ? "selected" : ""}>Start</option><option value="center" ${el.style.justifyContent === "center" ? "selected" : ""}>Center</option><option value="space-between" ${el.style.justifyContent === "space-between" ? "selected" : ""}>Space between</option><option value="flex-end" ${el.style.justifyContent === "flex-end" ? "selected" : ""}>End</option></select></div>
          </div>
          <div class="field-row" style="margin-top:8px;"><label class="field-label" for="ins-gap">Gap (px)</label><input type="number" id="ins-gap" class="field-input mono-nums" value="${numPx(el.style.gap || cs.gap)}" min="0" max="120" step="4"></div>
        </div>
      </details>

      <details class="ins-accordion" data-acc="size" ${accAttr("size")}>
        <summary class="ins-acc-summary"><span>Size</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="field-row-inline"><span class="field-label">Dimensions</span><button type="button" class="reset-link-btn" data-reset="size">Reset</button></div>
          <div class="field-grid-2">
            <div class="field-row"><label class="field-label" for="ins-w-num">Width</label><div class="unit-input-group"><input type="number" id="ins-w-num" class="mono-nums" value="${BS.esc(wParsed.num)}" placeholder="auto"><select id="ins-w-unit"><option value="auto" ${wParsed.unit === "auto" ? "selected" : ""}>auto</option><option value="px" ${wParsed.unit === "px" ? "selected" : ""}>px</option><option value="%" ${wParsed.unit === "%" ? "selected" : ""}>%</option><option value="rem" ${wParsed.unit === "rem" ? "selected" : ""}>rem</option></select></div></div>
            <div class="field-row"><label class="field-label" for="ins-mw-num">Max width</label><div class="unit-input-group"><input type="number" id="ins-mw-num" class="mono-nums" value="${BS.esc(mwParsed.num)}" placeholder="none"><select id="ins-mw-unit"><option value="auto" ${mwParsed.unit === "auto" ? "selected" : ""}>none</option><option value="px" ${mwParsed.unit === "px" ? "selected" : ""}>px</option><option value="%" ${mwParsed.unit === "%" ? "selected" : ""}>%</option><option value="ch" ${mwParsed.unit === "ch" ? "selected" : ""}>ch</option></select></div></div>
          </div>
          <div class="field-grid-2" style="margin-top:8px;">
            <div class="field-row"><label class="field-label" for="ins-mh-num">Min height</label><div class="unit-input-group"><input type="number" id="ins-mh-num" class="mono-nums" value="${BS.esc(mhParsed.num)}" placeholder="auto"><select id="ins-mh-unit"><option value="auto" ${mhParsed.unit === "auto" ? "selected" : ""}>auto</option><option value="px" ${mhParsed.unit === "px" ? "selected" : ""}>px</option><option value="vh" ${mhParsed.unit === "vh" ? "selected" : ""}>vh</option></select></div></div>
            <div class="field-row"><label class="field-label" for="ins-overflow">Overflow</label><select id="ins-overflow" class="field-select"><option value="">Default</option><option value="visible" ${el.style.overflow === "visible" ? "selected" : ""}>Visible</option><option value="hidden" ${el.style.overflow === "hidden" ? "selected" : ""}>Hidden</option><option value="auto" ${el.style.overflow === "auto" ? "selected" : ""}>Scroll</option></select></div>
          </div>
        </div>
      </details>

      <details class="ins-accordion" data-acc="spacing" ${accAttr("spacing")}>
        <summary class="ins-acc-summary"><span>Spacing &amp; box model</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="box-model-shell">
            <div class="field-row-inline" style="margin-bottom:0;">
              <label class="checkbox-row"><input type="checkbox" id="bm-link" ${linkBoxSides ? "checked" : ""}><span>Link sides</span></label>
              <button type="button" class="reset-link-btn" data-reset="spacing">Reset</button>
            </div>
            <div class="box-model-margin" title="Outer margin (px)">
              <span class="box-model-tag">margin</span>
              <input type="number" class="bm-inp" data-bm="marginTop" value="${mt}" aria-label="Margin top">
              <div class="box-model-mid">
                <input type="number" class="bm-inp" data-bm="marginLeft" value="${ml}" aria-label="Margin left">
                <div class="box-model-padding" title="Inner padding (px)">
                  <span class="box-model-tag">padding</span>
                  <input type="number" class="bm-inp" data-bm="paddingTop" value="${pt}" aria-label="Padding top">
                  <div class="box-model-mid">
                    <input type="number" class="bm-inp" data-bm="paddingLeft" value="${pl}" aria-label="Padding left">
                    <div class="box-model-core">&lt;${el.tagName.toLowerCase()}&gt;</div>
                    <input type="number" class="bm-inp" data-bm="paddingRight" value="${pr}" aria-label="Padding right">
                  </div>
                  <input type="number" class="bm-inp" data-bm="paddingBottom" value="${pb}" aria-label="Padding bottom">
                </div>
                <input type="number" class="bm-inp" data-bm="marginRight" value="${mr}" aria-label="Margin right">
              </div>
              <input type="number" class="bm-inp" data-bm="marginBottom" value="${mb}" aria-label="Margin bottom">
            </div>
          </div>
        </div>
      </details>

      <details class="ins-accordion" data-acc="appearance" ${accAttr("appearance")}>
        <summary class="ins-acc-summary"><span>Appearance</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="field-row-inline"><span class="field-label">Fill, border &amp; radius</span><button type="button" class="reset-link-btn" data-reset="appearance">Reset</button></div>
          <div class="field-row-inline">
            <span class="field-label">Background</span>
            <span id="ins-bg-slot">${BS.colorPicker.makeTrigger(el.style.backgroundColor || "none", "Pick background fill")}</span>
          </div>
          <div class="field-row-inline">
            <span class="field-label">Border color</span>
            <span id="ins-bc-slot">${BS.colorPicker.makeTrigger(el.style.borderColor || "none", "Pick border color")}</span>
          </div>
          <div class="field-grid-2">
            <div class="field-row"><label class="field-label" for="ins-rad">Radius (px)</label><input type="number" id="ins-rad" class="field-input mono-nums" value="${curRad}" min="0" max="64"></div>
            <div class="field-row"><label class="field-label" for="ins-shadow">Shadow</label><select id="ins-shadow" class="field-select"><option value="none">None</option><option value="0 4px 14px rgba(0,0,0,0.16)" ${el.style.boxShadow?.includes("14px") ? "selected" : ""}>Subtle</option><option value="0 16px 36px rgba(0,0,0,0.28)" ${el.style.boxShadow?.includes("36px") ? "selected" : ""}>Elevated</option></select></div>
          </div>
          <div class="field-row" style="margin-top:8px;">
            <label class="field-label" for="ins-opacity"><span>Opacity</span><span class="mono-nums" id="ins-op-val">${curOpacity}%</span></label>
            <input type="range" id="ins-opacity" class="range-input" min="10" max="100" step="1" value="${curOpacity}">
          </div>
        </div>
      </details>

      <details class="ins-accordion" data-acc="effects" ${accAttr("effects")}>
        <summary class="ins-acc-summary"><span>Effects &amp; interactions</span>${CHEVRON_SVG}</summary>
        <div class="ins-acc-body">
          <div class="field-row-inline"><span class="field-label">Filters &amp; hover</span><button type="button" class="reset-link-btn" data-reset="effects">Reset</button></div>
          <div class="field-row">
            <label class="field-label" for="ins-blur"><span>Blur filter</span><span class="mono-nums" id="ins-blur-val">${curBlur}px</span></label>
            <input type="range" id="ins-blur" class="range-input" min="0" max="16" step="1" value="${curBlur}">
          </div>
          <div class="field-row">
            <label class="field-label" for="ins-hover">Hover behavior</label>
            <select id="ins-hover" class="field-select">
              <option value="none" ${curHover === "none" ? "selected" : ""}>None</option>
              <option value="lift" ${curHover === "lift" ? "selected" : ""}>Subtle lift (-3px)</option>
              <option value="fade" ${curHover === "fade" ? "selected" : ""}>Soft opacity fade</option>
            </select>
          </div>
          <div class="field-row">
            <label class="field-label" for="ins-cursor-lbl">Custom cursor label</label>
            <input type="text" id="ins-cursor-lbl" class="field-input" value="${BS.esc(el.getAttribute("data-cursor") || "")}" placeholder="e.g. Inspect">
          </div>
        </div>
      </details>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
        <button type="button" class="pill-btn pill-btn-sm" id="ins-open-type">Typography</button>
        <button type="button" class="pill-btn pill-btn-sm" id="ins-dup">Duplicate</button>
        <button type="button" class="pill-btn pill-btn-danger pill-btn-sm" id="ins-del">Delete</button>
      </div>
    `;

    container.querySelectorAll(".ins-accordion").forEach((det) => {
      det.addEventListener("toggle", () => { if (det.open) openAccordions.add(det.dataset.acc); else openAccordions.delete(det.dataset.acc); });
    });

    const commit = () => BS.canvas.syncHTMLFromDOM(true);
    container.querySelector("#ins-sel-parent")?.addEventListener("click", () => BS.canvas.selectSection(sec.dataset.secId, null));
    container.querySelector("#ins-open-type")?.addEventListener("click", () => BS.workspace.openPanel("format"));

    container.querySelector("#ins-label").addEventListener("change", (e) => { sec.dataset.secLabel = e.target.value.trim() || "Section"; commit(); BS.canvas.selectSection(sec.dataset.secId, el); });
    container.querySelector("#ins-col-span").addEventListener("change", (e) => BS.canvas.setSectionSpan(sec.dataset.secId, Number(e.target.value)));
    if (adjCols) {
      container.querySelectorAll("[data-adj-count]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = Number(btn.dataset.adjCount);
          while (adjCols.children.length < target) {
            const c = document.createElement("div");
            c.className = "bs-card";
            c.innerHTML = `<h3 contenteditable="true">Column 0${adjCols.children.length + 1}</h3><p contenteditable="true">Editable column card inside your adjustable grid.</p>`;
            adjCols.appendChild(c);
          }
          while (adjCols.children.length > target) adjCols.lastElementChild.remove();
          adjCols.dataset.colCount = String(target);
          adjCols.style.setProperty("--cols-template", `repeat(${target}, minmax(0, 1fr))`);
          commit();
          renderInspectorPanel(container);
        });
      });
      container.querySelector("#ins-adj-ratio")?.addEventListener("change", (e) => {
        const v = e.target.value;
        adjCols.style.setProperty("--cols-template", v === "equal" ? `repeat(${adjCols.children.length}, minmax(0, 1fr))` : v);
        commit();
      });
    }
    container.querySelector("#ins-upload-media")?.addEventListener("click", () => {
      BS.canvas.openDirectMediaUpload(mediaTarget || img);
    });
    container.querySelector("#ins-swap-img")?.addEventListener("click", () => {
      BS.openImageLibrary((src, alt) => {
        BS.canvas.applyMediaUrlToTarget(mediaTarget || img, src, alt, "image");
        renderInspectorPanel(container);
      });
    });
    container.querySelector("#ins-surface").addEventListener("change", (e) => { sec.classList.remove("is-surface", "is-surface-alt", "is-inverted"); if (e.target.value !== "default") sec.classList.add(e.target.value); commit(); });
    container.querySelector("#ins-fullheight")?.addEventListener("change", (e) => { sec.classList.toggle("is-fullheight", e.target.checked); commit(); });
    if (chartEl && BS.charts?.renderInspectorEditor) {
      const slot = container.querySelector("#ins-chart-slot");
      if (slot) BS.charts.renderInspectorEditor(slot, chartEl, commit);
    }
    container.querySelector("#ins-width")?.addEventListener("change", (e) => { inner.classList.remove("w-680", "w-900", "w-1280", "w-full"); if (e.target.value !== "default") inner.classList.add(e.target.value); commit(); });
    [["#ins-hide-d", "data-hide-desktop"], ["#ins-hide-t", "data-hide-tablet"], ["#ins-hide-m", "data-hide-mobile"]].forEach(([sel, attr]) => {
      container.querySelector(sel)?.addEventListener("change", (e) => { if (e.target.checked) sec.setAttribute(attr, "true"); else sec.removeAttribute(attr); commit(); });
    });
    container.querySelector("#ins-href")?.addEventListener("change", (e) => { anchor.setAttribute("href", e.target.value.trim() || "#"); commit(); });
    container.querySelector("#ins-img-alt")?.addEventListener("change", (e) => { img.setAttribute("alt", e.target.value.trim()); commit(); });
    container.querySelector("#ins-img-fit")?.addEventListener("change", (e) => { img.style.objectFit = e.target.value; commit(); });

    container.querySelector("#ins-display").addEventListener("change", (e) => { el.style.display = e.target.value; commit(); });
    container.querySelector("#ins-dir").addEventListener("change", (e) => { el.style.flexDirection = e.target.value; commit(); });
    container.querySelector("#ins-align").addEventListener("change", (e) => { el.style.alignItems = e.target.value; commit(); });
    container.querySelector("#ins-justify").addEventListener("change", (e) => { el.style.justifyContent = e.target.value; commit(); });
    container.querySelector("#ins-gap").addEventListener("input", (e) => { el.style.gap = `${e.target.value}px`; commit(); });

    const bindUnit = (numSel, unitSel, prop) => {
      const nEl = container.querySelector(numSel), uEl = container.querySelector(unitSel);
      const apply = () => { el.style[prop] = (uEl.value === "auto" || nEl.value === "") ? "" : `${nEl.value}${uEl.value}`; commit(); };
      nEl.addEventListener("input", () => { if (uEl.value === "auto" && nEl.value !== "") uEl.value = "px"; apply(); });
      uEl.addEventListener("change", apply);
    };
    bindUnit("#ins-w-num", "#ins-w-unit", "width");
    bindUnit("#ins-mw-num", "#ins-mw-unit", "maxWidth");
    bindUnit("#ins-mh-num", "#ins-mh-unit", "minHeight");
    container.querySelector("#ins-overflow").addEventListener("change", (e) => { el.style.overflow = e.target.value; commit(); });

    const linkCb = container.querySelector("#bm-link");
    linkCb.addEventListener("change", () => { linkBoxSides = linkCb.checked; });
    container.querySelectorAll("[data-bm]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const prop = inp.dataset.bm, val = `${inp.value || 0}px`;
        if (linkBoxSides) {
          const prefix = prop.startsWith("margin") ? "margin" : "padding";
          ["Top", "Right", "Bottom", "Left"].forEach((s) => {
            const p = `${prefix}${s}`; el.style[p] = val;
            const sib = container.querySelector(`[data-bm="${p}"]`);
            if (sib && sib !== inp) sib.value = inp.value;
          });
        } else el.style[prop] = val;
        commit();
      });
    });

    // Custom Color Pickers for Background & Border (connected to Master Theme Palette!)
    container.querySelector("#ins-bg-slot .swatch-trigger")?.addEventListener("click", (e) => {
      BS.colorPicker.open(e.currentTarget, el.style.backgroundColor || cs.backgroundColor, (col) => {
        el.style.backgroundColor = col; commit(); renderInspectorPanel(container);
      }, { allowClear: true, onSelectToken: (cssVar) => { el.style.backgroundColor = cssVar; commit(); renderInspectorPanel(container); } });
    });

    container.querySelector("#ins-bc-slot .swatch-trigger")?.addEventListener("click", (e) => {
      BS.colorPicker.open(e.currentTarget, el.style.borderColor || cs.borderColor, (col) => {
        if (col) { if (!el.style.borderWidth) el.style.border = `1px solid ${col}`; else el.style.borderColor = col; }
        else el.style.border = "";
        commit(); renderInspectorPanel(container);
      }, { allowClear: true, onSelectToken: (cssVar) => { el.style.border = `1px solid ${cssVar}`; commit(); renderInspectorPanel(container); } });
    });

    container.querySelector("#ins-rad").addEventListener("input", (e) => { el.style.borderRadius = `${e.target.value}px`; });
    container.querySelector("#ins-rad").addEventListener("change", commit);
    container.querySelector("#ins-shadow").addEventListener("change", (e) => { el.style.boxShadow = e.target.value === "none" ? "" : e.target.value; commit(); });
    container.querySelector("#ins-opacity").addEventListener("input", (e) => { el.style.opacity = String(Number(e.target.value) / 100); container.querySelector("#ins-op-val").textContent = `${e.target.value}%`; });
    container.querySelector("#ins-opacity").addEventListener("change", commit);
    container.querySelector("#ins-blur").addEventListener("input", (e) => { const v = Number(e.target.value); el.style.filter = v > 0 ? `blur(${v}px)` : ""; container.querySelector("#ins-blur-val").textContent = `${v}px`; });
    container.querySelector("#ins-blur").addEventListener("change", commit);
    container.querySelector("#ins-hover").addEventListener("change", (e) => { if (e.target.value === "none") el.removeAttribute("data-hover"); else el.setAttribute("data-hover", e.target.value); commit(); });
    container.querySelector("#ins-cursor-lbl").addEventListener("change", (e) => { const v = e.target.value.trim(); if (v) el.setAttribute("data-cursor", v); else el.removeAttribute("data-cursor"); commit(); });

    container.querySelectorAll("[data-reset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const grp = btn.dataset.reset;
        if (grp === "layout") ["display", "flexDirection", "alignItems", "justifyContent", "gap"].forEach((p) => { el.style[p] = ""; });
        if (grp === "size") ["width", "maxWidth", "minHeight", "overflow"].forEach((p) => { el.style[p] = ""; });
        if (grp === "spacing") ["marginTop", "marginRight", "marginBottom", "marginLeft", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].forEach((p) => { el.style[p] = ""; });
        if (grp === "appearance") ["backgroundColor", "border", "borderColor", "borderRadius", "boxShadow", "opacity"].forEach((p) => { el.style[p] = ""; });
        if (grp === "effects") { el.style.filter = ""; el.removeAttribute("data-hover"); el.removeAttribute("data-cursor"); }
        commit(); renderInspectorPanel(container); BS.toast(`Reset ${grp} styles`);
      });
    });

    container.querySelector("#ins-dup").addEventListener("click", () => BS.canvas.duplicateSection(sec.dataset.secId));
    container.querySelector("#ins-del").addEventListener("click", () => BS.canvas.deleteSection(sec.dataset.secId));
  }

  /* ------------------------------------------------------------------------
     6. Motion & Cursor Panel
     ------------------------------------------------------------------------ */
  function renderMotionPanel(container) {
    const sec = BS.state.selectedSecId ? document.querySelector(`#canvas-root > [data-sec-id="${CSS.escape(BS.state.selectedSecId)}"]`) : null;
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
          <input type="range" id="mot-mag" class="range-input" min="0" max="0.35" step="0.01" value="${curMag}" ${el ? "" : "disabled"}>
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
      </div>
    `;

    container.querySelector("#mot-scroll")?.addEventListener("change", (e) => { if (!sec) return; if (e.target.value === "none") sec.removeAttribute("data-motion"); else sec.setAttribute("data-motion", e.target.value); BS.canvas.syncHTMLFromDOM(true); });
    container.querySelector("#mot-mag")?.addEventListener("input", (e) => { if (!el) return; const v = parseFloat(e.target.value); container.querySelector("#mot-mag-val").textContent = String(v); if (v > 0) el.setAttribute("data-magnetic", String(v)); else el.removeAttribute("data-magnetic"); });
    container.querySelector("#mot-mag")?.addEventListener("change", () => BS.canvas.syncHTMLFromDOM(true));
    container.querySelector("#cur-mode").addEventListener("change", (e) => { BS.state.project.cursor = { ...cursorCfg, mode: e.target.value }; BS.canvas.applyCursorConfig(); BS.scheduleSave(); BS.toast(`Cursor preset: ${e.target.value}`); });
    container.querySelector("#cur-lerp").addEventListener("input", (e) => { const val = parseFloat(e.target.value); BS.state.project.cursor = { ...BS.state.project.cursor, lerp: val }; container.querySelector("#cur-lerp-val").textContent = String(val); });
    container.querySelector("#cur-lerp").addEventListener("change", () => BS.scheduleSave());
  }

  /* ------------------------------------------------------------------------
     7. Versions Panel
     ------------------------------------------------------------------------ */
  function renderVersionsPanel(container) {
    const versions = BS.state.project.versions || [];
    container.innerHTML = `
      <div class="panel-section">
        <div class="field-row">
          <label class="field-label" for="ver-name-inp">Checkpoint label</label>
          <div style="display:flex;gap:6px;">
            <input type="text" id="ver-name-inp" class="field-input" placeholder="e.g. Before pricing update">
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-save-ver">Save</button>
          </div>
        </div>
      </div>
      <div id="versions-list"></div>
    `;
    container.querySelector("#btn-save-ver").addEventListener("click", () => { const inp = container.querySelector("#ver-name-inp"); BS.createVersion(inp.value.trim()); inp.value = ""; renderVersionsPanel(container); });
    const list = container.querySelector("#versions-list");
    if (versions.length === 0) { list.innerHTML = `<div class="empty-state-box"><p class="panel-muted">No saved checkpoints yet.</p></div>`; return; }

    versions.forEach((v) => {
      const card = document.createElement("div");
      card.className = "version-card";
      const timeStr = new Date(v.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      card.innerHTML = `
        <div class="version-top"><span class="version-name">${BS.esc(v.label)}</span><span class="layer-tag mono-nums">v${v.num}</span></div>
        <div class="version-meta mono-nums">${timeStr} · ${v.sectionCount} sections</div>
        <div class="version-actions">
          <button type="button" class="pill-btn pill-btn-sm" data-v-act="restore">Restore</button>
          <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-v-act="branch">Branch</button>
          <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" data-v-act="del">Delete</button>
        </div>
      `;
      card.querySelector('[data-v-act="restore"]').addEventListener("click", () => { Object.assign(BS.state.project, { html: v.html, tokens: { ...v.tokens }, masterGuide: { ...(v.masterGuide || {}) }, customCSS: v.customCSS, customJS: v.customJS, look: v.look, canvasTheme: v.canvasTheme }); BS.canvas.renderProject(); BS.pushHistory("restore-version"); BS.scheduleSave(); BS.toast(`Restored ${v.label}`); });
      card.querySelector('[data-v-act="branch"]').addEventListener("click", async () => { const branch = { ...BS.state.project, id: BS.uid("proj"), title: `${BS.state.project.title} (${v.label})`, html: v.html, tokens: { ...v.tokens }, versions: [], updatedAt: Date.now() }; BS.state.project = branch; await BS.vfs.put("projects", branch); BS.canvas.renderProject(); BS.emit("project:switched", branch); BS.toast(`Branched into "${branch.title}"`); });
      card.querySelector('[data-v-act="del"]').addEventListener("click", () => { BS.state.project.versions = versions.filter((i) => i.id !== v.id); BS.scheduleSave(); BS.emit("versions:change", BS.state.project.versions); renderVersionsPanel(container); });
      list.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     8. Extensions Panel
     ------------------------------------------------------------------------ */
  BS.installExtensionHTML = async function (name, html) {
    const ext = { id: BS.uid("ext"), name: name || "Custom extension", desc: "User-installed sandboxed HTML extension", html };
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
      <div class="panel-section"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;"><button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="btn-install-ext">Install .html extension</button><span class="layer-tag">sandbox</span></div></div>
      <div class="panel-section">
        <div class="field-row"><label class="field-label" for="ext-select">Active extension</label><select id="ext-select" class="field-select">${allExts.map((e) => `<option value="${e.id}" ${e.id === current?.id ? "selected" : ""}>${BS.esc(e.name)}</option>`).join("")}</select></div>
        <p class="panel-muted">${BS.esc(current?.desc || "")}</p>
      </div>
      <div id="ext-stage"></div>
    `;
    container.querySelector("#btn-install-ext").addEventListener("click", () => document.getElementById("ext-file-input")?.click());
    container.querySelector("#ext-select").addEventListener("change", (e) => { activeExtId = e.target.value; renderExtensionsPanel(container); });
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
      const reply = (result) => { try { event.source?.postMessage({ type: "editor:rpc:result", id: msg.id, result }, "*"); } catch (_) {} };
      const { method, params = {} } = msg;
      if (method === "host:getSelection") {
        const el = BS.state.selectedEl;
        reply(el ? { id: BS.state.selectedSecId, tagName: el.tagName, html: el.outerHTML.slice(0, 1200), rect: el.getBoundingClientRect() } : null);
      } else if (method === "host:getTokens") {
        reply({ theme: BS.state.project.canvasTheme, look: BS.state.project.look, tokens: BS.state.project.tokens, customPalette: BS.state.project.customPalette });
      } else if (method === "host:insertHTML" && typeof params.html === "string") {
        BS.canvas.insertRawHTML(params.html.replace(/<script[\s\S]*?<\/script>/gi, "")); reply({ inserted: true });
      } else if (method === "host:updateStyle") {
        const el = BS.state.selectedEl;
        if (el && params.styles && typeof params.styles === "object") { Object.entries(params.styles).forEach(([k, v]) => { el.style[k] = String(v); }); BS.canvas.syncHTMLFromDOM(true); reply({ updated: true }); }
        else reply({ updated: false });
      } else if (method === "host:attachAsset" && params.name && params.dataUrl) {
        const asset = { id: BS.uid("asset"), name: String(params.name), ext: String(params.name).split(".").pop() || "svg", kind: "image", dataUrl: String(params.dataUrl), addedAt: Date.now() };
        BS.state.assets.unshift(asset); await BS.vfs.put("assets", asset); BS.workspace.refreshPanel("assets"); reply({ id: asset.id });
      } else if (method === "host:notify") {
        BS.toast(String(params.message || "Extension notification")); reply({ ok: true });
      }
    });
  }
})();
