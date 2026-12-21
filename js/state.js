/* ==========================================================================
   beStudio Pro: Core State Store, Google Fonts Loader, Master Theme & VFS
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  const listeners = new Map();
  BS.on = function (evt, fn) {
    if (!listeners.has(evt)) listeners.set(evt, new Set());
    listeners.get(evt).add(fn);
    return () => listeners.get(evt)?.delete(fn);
  };
  BS.emit = function (evt, payload) {
    const set = listeners.get(evt);
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (e) { console.error("[BeStudio event]", evt, e); }
    });
  };

  BS.uid = function (prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  };

  BS.esc = function (str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  // Curated Google Fonts quick library + dynamic loader for ANY Google Font
  BS.POPULAR_GOOGLE_FONTS = [
    "Inter",
    "Plus Jakarta Sans",
    "DM Sans",
    "Manrope",
    "Space Grotesk",
    "IBM Plex Sans",
    "Instrument Serif",
    "Newsreader",
    "Lora",
    "Playfair Display",
    "Fraunces",
    "Outfit",
    "Syne",
    "JetBrains Mono",
    "IBM Plex Mono"
  ];

  const loadedFonts = new Set(["Inter", "Plus Jakarta Sans", "JetBrains Mono"]);

  BS.loadGoogleFont = function (rawName, addToProject = true) {
    const name = String(rawName || "").trim();
    if (!name) return null;
    if (!loadedFonts.has(name)) {
      const slug = encodeURIComponent(name).replace(/%20/g, "+");
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${slug}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap`;
      link.dataset.googleFont = name;
      document.head.appendChild(link);
      loadedFonts.add(name);
    }
    if (addToProject) {
      const list = BS.state.project.googleFonts || [];
      if (!list.includes(name)) {
        list.push(name);
        BS.state.project.googleFonts = list;
        BS.scheduleSave();
      }
    }
    BS.emit("fonts:loaded", name);
    return name;
  };

  BS.getAvailableFonts = function () {
    const set = new Set([
      "Inter",
      "Plus Jakarta Sans",
      "JetBrains Mono",
      ...(BS.state.project.googleFonts || []),
      ...(BS.state.assets || []).filter((a) => a.kind === "font").map((a) => a.fontFamily)
    ]);
    return Array.from(set).filter(Boolean);
  };

  BS.LOOKS = [
    {
      id: "monochrome-dark",
      name: "Obsidian graphite",
      theme: "dark",
      tokens: { "--c-bg": "#0c0c0e", "--c-surface": "#141417", "--c-surface-alt": "#1c1c21", "--c-border": "#27272d", "--c-text": "#e4e4e7", "--c-text-muted": "#9898a2", "--c-primary": "#e4e4e7", "--c-primary-ink": "#111113", "--c-radius": "16px" }
    },
    {
      id: "warm-charcoal",
      name: "Warm charcoal",
      theme: "dark",
      tokens: { "--c-bg": "#121110", "--c-surface": "#1a1816", "--c-surface-alt": "#24211e", "--c-border": "#302c28", "--c-text": "#ebe5dc", "--c-text-muted": "#a3998c", "--c-primary": "#e8dfd2", "--c-primary-ink": "#141210", "--c-radius": "14px" }
    },
    {
      id: "midnight-slate",
      name: "Midnight slate",
      theme: "dark",
      tokens: { "--c-bg": "#0b0f16", "--c-surface": "#121822", "--c-surface-alt": "#1a2230", "--c-border": "#263142", "--c-text": "#e2e8f0", "--c-text-muted": "#94a3b8", "--c-primary": "#cbd5e1", "--c-primary-ink": "#0b0f16", "--c-radius": "16px" }
    },
    {
      id: "forest-ink",
      name: "Forest ink",
      theme: "dark",
      tokens: { "--c-bg": "#0e1612", "--c-surface": "#15211b", "--c-surface-alt": "#1d2d25", "--c-border": "#283c32", "--c-text": "#e4ebe6", "--c-text-muted": "#9ab0a3", "--c-primary": "#c9e2c5", "--c-primary-ink": "#0e1612", "--c-radius": "16px" }
    },
    {
      id: "espresso-umber",
      name: "Espresso umber",
      theme: "dark",
      tokens: { "--c-bg": "#15110f", "--c-surface": "#1f1916", "--c-surface-alt": "#29211d", "--c-border": "#3a2e28", "--c-text": "#f0e6df", "--c-text-muted": "#b09c8f", "--c-primary": "#d9a982", "--c-primary-ink": "#15110f", "--c-radius": "12px" }
    },
    {
      id: "deep-marine",
      name: "Deep marine",
      theme: "dark",
      tokens: { "--c-bg": "#091318", "--c-surface": "#101e26", "--c-surface-alt": "#172a35", "--c-border": "#223b4a", "--c-text": "#e2f0f5", "--c-text-muted": "#8eb0bf", "--c-primary": "#8bd3e6", "--c-primary-ink": "#091318", "--c-radius": "14px" }
    },
    {
      id: "paper-light",
      name: "Paper light",
      theme: "light",
      tokens: { "--c-bg": "#f8f8f6", "--c-surface": "#ffffff", "--c-surface-alt": "#efefe9", "--c-border": "#e1e1da", "--c-text": "#18181b", "--c-text-muted": "#61616a", "--c-primary": "#18181b", "--c-primary-ink": "#fafaf9", "--c-radius": "14px" }
    },
    {
      id: "warm-editorial",
      name: "Warm editorial",
      theme: "light",
      tokens: { "--c-bg": "#f5f1ea", "--c-surface": "#fcfaf5", "--c-surface-alt": "#ebe4d7", "--c-border": "#dcd2c1", "--c-text": "#221e1a", "--c-text-muted": "#6c6358", "--c-primary": "#2a241e", "--c-primary-ink": "#fcfaf5", "--c-radius": "10px" }
    },
    {
      id: "swiss-grid",
      name: "Swiss grid",
      theme: "light",
      tokens: { "--c-bg": "#ffffff", "--c-surface": "#f7f7f7", "--c-surface-alt": "#ededed", "--c-border": "#d4d4d4", "--c-text": "#141414", "--c-text-muted": "#555555", "--c-primary": "#c93b22", "--c-primary-ink": "#ffffff", "--c-radius": "4px" }
    },
    {
      id: "alabaster-stone",
      name: "Alabaster stone",
      theme: "light",
      tokens: { "--c-bg": "#f2f1ee", "--c-surface": "#faf9f7", "--c-surface-alt": "#e6e4df", "--c-border": "#d6d3cc", "--c-text": "#262421", "--c-text-muted": "#6e6a63", "--c-primary": "#44403c", "--c-primary-ink": "#faf9f7", "--c-radius": "16px" }
    },
    {
      id: "sage-linen",
      name: "Sage linen",
      theme: "light",
      tokens: { "--c-bg": "#f1f4f1", "--c-surface": "#fafcfa", "--c-surface-alt": "#e3eae4", "--c-border": "#cfd9d1", "--c-text": "#1b261e", "--c-text-muted": "#586b5e", "--c-primary": "#284734", "--c-primary-ink": "#f5faf6", "--c-radius": "14px" }
    },
    {
      id: "nordic-mist",
      name: "Nordic mist",
      theme: "light",
      tokens: { "--c-bg": "#f2f5f8", "--c-surface": "#ffffff", "--c-surface-alt": "#e4ebf1", "--c-border": "#cfd9e3", "--c-text": "#16212e", "--c-text-muted": "#5a6b7d", "--c-primary": "#1e3a5f", "--c-primary-ink": "#ffffff", "--c-radius": "12px" }
    }
  ];

  BS.applyLook = function (lookId) {
    const look = BS.LOOKS.find((l) => l.id === lookId);
    if (!look) return;
    const p = BS.state.project;
    p.look = look.id;
    p.canvasTheme = look.theme;
    p.tokens = { ...look.tokens };
    BS.canvas?.renderProject();
    BS.pushHistory("look-change");
    BS.scheduleSave();
    BS.emit("canvas-theme:change", p.canvasTheme);
    BS.workspace?.refreshPanel("tokens");
    BS.playSound("snap");
    BS.toast(`Applied palette: ${look.name}`);
  };

  function svgDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  }

  BS.IMAGE_LIBRARY = [
    {
      id: "img_arch_concrete",
      name: "Concrete Pavilion",
      category: "Architecture",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#18191c"/><rect x="70" y="90" width="360" height="320" fill="#25272d" stroke="#3c3f4a"/><rect x="330" y="150" width="390" height="260" fill="#2f323a" stroke="#4d5160"/><line x1="70" y1="410" x2="720" y2="410" stroke="#767a8a" stroke-width="2"/><circle cx="620" cy="110" r="32" fill="none" stroke="#6a6e7e" stroke-width="1.5"/></svg>`)
    },
    {
      id: "img_warm_arch",
      name: "Warm Courtyard",
      category: "Architecture",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#ebe4d7"/><path d="M120 420V220a140 140 0 0 1 280 0v200z" fill="#d9cebc"/><rect x="440" y="130" width="240" height="290" fill="#f7f3eb" stroke="#c8baa5"/><line x1="80" y1="420" x2="720" y2="420" stroke="#8a7c69" stroke-width="1.5"/></svg>`)
    },
    {
      id: "img_studio_ui",
      name: "Minimal Dashboard",
      category: "Product",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#111215"/><rect x="40" y="40" width="720" height="420" rx="18" fill="#181a1f" stroke="#2c303a"/><rect x="64" y="96" width="160" height="340" rx="10" fill="#121318" stroke="#252830"/><rect x="244" y="96" width="492" height="160" rx="10" fill="#121318" stroke="#252830"/><path d="M270 220 C340 155, 420 190, 500 140 C580 100, 650 165, 710 120" stroke="#d4d4dc" stroke-width="2" fill="none"/><rect x="244" y="276" width="236" height="160" rx="10" fill="#121318" stroke="#252830"/><rect x="500" y="276" width="236" height="160" rx="10" fill="#121318" stroke="#252830"/></svg>`)
    },
    {
      id: "img_acoustic_hw",
      name: "Acoustic Monitor",
      category: "Product",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#101113"/><rect x="150" y="75" width="500" height="350" rx="28" fill="#1a1c20" stroke="#31343d" stroke-width="1.5"/><circle cx="320" cy="250" r="102" fill="#121316" stroke="#424652" stroke-width="1.5"/><circle cx="320" cy="250" r="46" fill="#202229" stroke="#5b6070"/><circle cx="536" cy="195" r="44" fill="#121316" stroke="#424652"/></svg>`)
    },
    {
      id: "img_ceramic_still",
      name: "Stoneware Vessels",
      category: "Editorial",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#e8e4dc"/><ellipse cx="400" cy="400" rx="250" ry="24" fill="#d5cfc4"/><rect x="260" y="180" width="130" height="215" rx="48" fill="#3a3835"/><rect x="425" y="235" width="115" height="160" rx="36" fill="#c7bfb1" stroke="#9e9587"/></svg>`)
    },
    {
      id: "img_forest_mist",
      name: "Nordic Ridge",
      category: "Landscape",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#131c18"/><path d="M0 320 L180 210 L350 290 L560 155 L800 270 V500 H0 Z" fill="#1c2a23"/><path d="M0 385 L220 280 L430 355 L640 245 L800 325 V500 H0 Z" fill="#26382f"/><circle cx="620" cy="105" r="36" fill="#c9d9ce" fill-opacity="0.22"/></svg>`)
    },
    {
      id: "img_swiss_poster",
      name: "Swiss Grid Study",
      category: "Abstract",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#f5f5f3"/><g stroke="#d5d5d0" stroke-width="1"><line x1="200" y1="0" x2="200" y2="500"/><line x1="400" y1="0" x2="400" y2="500"/><line x1="600" y1="0" x2="600" y2="500"/><line x1="0" y1="166" x2="800" y2="166"/><line x1="0" y1="333" x2="800" y2="333"/></g><circle cx="400" cy="250" r="110" fill="#1c1c1f"/><rect x="400" y="166" width="200" height="167" fill="#c93b22" fill-opacity="0.88"/></svg>`)
    },
    {
      id: "img_topo_lines",
      name: "Contour Elevation",
      category: "Abstract",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#101318"/><g fill="none" stroke="#536275" stroke-width="1.2" opacity="0.6"><ellipse cx="400" cy="250" rx="340" ry="180"/><ellipse cx="400" cy="250" rx="270" ry="142"/><ellipse cx="400" cy="250" rx="200" ry="104"/><ellipse cx="400" cy="250" rx="130" ry="68"/><ellipse cx="400" cy="250" rx="64" ry="34"/></g></svg>`)
    },
    {
      id: "img_linen_light",
      name: "Gallery Wall",
      category: "Editorial",
      url: svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#f4f3ef"/><rect x="180" y="80" width="200" height="270" fill="#ffffff" stroke="#d9d6ce" stroke-width="2"/><rect x="206" y="106" width="148" height="218" fill="#e6e3db"/><rect x="420" y="120" width="200" height="230" fill="#ffffff" stroke="#d9d6ce" stroke-width="2"/><rect x="446" y="146" width="148" height="178" fill="#232327"/></svg>`)
    }
  ];

  BS.FONT_PAIRINGS = [
    { id: "jakarta-inter", label: "Plus Jakarta + Inter", display: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif' },
    { id: "inter-inter", label: "Inter clean", display: '"Inter", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif' },
    { id: "editorial-serif", label: "Georgia + Inter", display: 'Georgia, "Times New Roman", serif', body: '"Inter", system-ui, sans-serif' },
    { id: "mono-tech", label: "JetBrains Mono + Inter", display: '"JetBrains Mono", ui-monospace, monospace', body: '"Inter", system-ui, sans-serif' }
  ];

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
    catch (_) { return fallback; }
  }

  BS.state = {
    editorTheme: localStorage.getItem("bs_editor_theme") || "dark",
    editorAccent: localStorage.getItem("bs_editor_accent") || "graphite",
    editorDensity: localStorage.getItem("bs_editor_density") || "comfortable",
    editorFont: localStorage.getItem("bs_editor_font") || "Inter",
    mode: "edit",
    viewport: 1280,
    zoom: 1,
    gridVisible: false,
    focusCanvas: false,
    soundEnabled: false,
    copiedSectionHTML: null,
    recentBlocks: loadJson("bs_recent_blocks", []),
    recentColors: loadJson("bs_recent_colors", []),
    project: {
      id: "proj_default",
      title: "Meridian Cloud",
      templateId: "saas-landing",
      canvasTheme: "dark",
      look: "monochrome-dark",
      tokens: { ...BS.LOOKS[0].tokens },
      customPalette: [],
      masterGuide: {
        displayFont: "Plus Jakarta Sans",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSize: 16,
        lineHeight: 1.6,
        sectionPadY: 64,
        containerWidth: 1080
      },
      googleFonts: ["Inter", "Plus Jakarta Sans", "JetBrains Mono"],
      fontPairing: "jakarta-inter",
      customCSS: "",
      customJS: "",
      cursor: { mode: "none", lerp: 0.18 },
      pages: [{ id: "page_home", name: "Home", slug: "index", html: "" }],
      activePageId: "page_home",
      html: "",
      versions: [],
      updatedAt: Date.now()
    },
    projectsIndex: [],
    assets: [],
    extensions: [],
    selectedSecId: null,
    selectedEl: null,
    dirHandle: null
  };

  BS.recordRecentBlock = function (blockId) {
    const list = (BS.state.recentBlocks || []).filter((id) => id !== blockId);
    list.unshift(blockId);
    BS.state.recentBlocks = list.slice(0, 4);
    try { localStorage.setItem("bs_recent_blocks", JSON.stringify(BS.state.recentBlocks)); } catch (_) {}
    BS.emit("recent-blocks:change");
  };

  // Undo / Redo Stack
  const history = { past: [], future: [], limit: 50, paused: false };

  BS.pushHistory = function (reason = "edit") {
    if (history.paused) return;
    const snap = JSON.stringify({
      html: BS.state.project.html,
      tokens: BS.state.project.tokens,
      masterGuide: BS.state.project.masterGuide,
      customCSS: BS.state.project.customCSS,
      customJS: BS.state.project.customJS,
      look: BS.state.project.look,
      canvasTheme: BS.state.project.canvasTheme
    });
    if (history.past[history.past.length - 1] === snap) return;
    history.past.push(snap);
    if (history.past.length > history.limit) history.past.shift();
    history.future = [];
    BS.emit("history:change", { canUndo: history.past.length > 1, canRedo: false, reason });
  };

  BS.undo = function () {
    if (history.past.length <= 1) return;
    const current = history.past.pop();
    history.future.push(current);
    applySnapshot(JSON.parse(history.past[history.past.length - 1]));
    BS.toast("Undid last change");
  };

  BS.redo = function () {
    if (history.future.length === 0) return;
    const nextStr = history.future.pop();
    history.past.push(nextStr);
    applySnapshot(JSON.parse(nextStr));
    BS.toast("Redid change");
  };

  function applySnapshot(snap) {
    history.paused = true;
    Object.assign(BS.state.project, snap);
    BS.emit("project:restored", BS.state.project);
    BS.emit("history:change", { canUndo: history.past.length > 1, canRedo: history.future.length > 0 });
    history.paused = false;
    BS.scheduleSave();
  }

  BS.toast = function (message) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 160ms ease";
      setTimeout(() => el.remove(), 170);
    }, 2400);
  };

  let audioCtx = null;
  BS.playSound = function (kind = "click") {
    if (!BS.state.soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const freqs = { click: 520, snap: 680, save: 440, pop: 360 };
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[kind] || 500, now);
      osc.frequency.exponentialRampToValueAtTime((freqs[kind] || 500) * 0.65, now + 0.045);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch (_) {}
  };

  function hexToRgb(hex) {
    if (!hex || typeof hex !== "string") return [0, 0, 0];
    let h = hex.trim().replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    if (h.length !== 6) return [0, 0, 0];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  BS.contrastRatio = function (hex1, hex2) {
    const l1 = luminance(hex1);
    const l2 = luminance(hex2);
    return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  };

  const DB_NAME = "beStudioProVFS";
  const DB_VER = 1;
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!window.indexedDB) { resolve(null); return; }
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("projects")) db.createObjectStore("projects", { keyPath: "id" });
        if (!db.objectStoreNames.contains("assets")) db.createObjectStore("assets", { keyPath: "id" });
        if (!db.objectStoreNames.contains("extensions")) db.createObjectStore("extensions", { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return dbPromise;
  }

  BS.vfs = {
    async put(store, item) {
      const db = await openDB();
      if (!db) { try { localStorage.setItem(`bs_${store}_${item.id}`, JSON.stringify(item)); } catch (_) {} return; }
      return new Promise((res) => {
        const tx = db.transaction(store, "readwrite");
        tx.objectStore(store).put(item);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    },
    async get(store, id) {
      const db = await openDB();
      if (!db) {
        try { return JSON.parse(localStorage.getItem(`bs_${store}_${id}`) || "null"); } catch (_) { return null; }
      }
      return new Promise((res) => {
        const tx = db.transaction(store, "readonly");
        const req = tx.objectStore(store).get(id);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
    },
    async getAll(store) {
      const db = await openDB();
      if (!db) return [];
      return new Promise((res) => {
        const tx = db.transaction(store, "readonly");
        const req = tx.objectStore(store).getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => res([]);
      });
    },
    async del(store, id) {
      const db = await openDB();
      if (!db) return;
      return new Promise((res) => {
        const tx = db.transaction(store, "readwrite");
        tx.objectStore(store).delete(id);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    }
  };

  function setSaveBadge(status, label) {
    const pill = document.getElementById("save-status");
    if (!pill) return;
    pill.classList.remove("is-saved", "is-unsaved", "is-saving", "is-error");
    pill.classList.add(`is-${status}`);
    const lbl = pill.querySelector(".status-label");
    if (lbl) lbl.textContent = label;
  }

  function slugifyPage(name, idx = 0) {
    const clean = String(name || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (!clean || (idx === 0 && clean === "home")) return idx === 0 ? "index" : `page-${idx + 1}`;
    return clean;
  }

  BS.normalizeProject = function (raw = {}) {
    const lookObj = BS.LOOKS.find((l) => l.id === raw.look) || BS.LOOKS[0];
    const baseGuide = {
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      baseSize: 16,
      lineHeight: 1.6,
      sectionPadY: 64,
      containerWidth: 1080
    };
    const rawHtml = typeof raw.html === "string" ? raw.html : "";
    let pages = Array.isArray(raw.pages) && raw.pages.length
      ? raw.pages.map((pg, idx) => ({
          id: pg.id || (idx === 0 ? "page_home" : BS.uid("page")),
          name: pg.name || (idx === 0 ? "Home" : `Page ${idx + 1}`),
          slug: pg.slug || slugifyPage(pg.name, idx),
          html: typeof pg.html === "string" ? pg.html : (idx === 0 ? rawHtml : "")
        }))
      : [{ id: "page_home", name: "Home", slug: "index", html: rawHtml }];
    let activePageId = pages.some((pg) => pg.id === raw.activePageId) ? raw.activePageId : pages[0].id;
    const activePg = pages.find((pg) => pg.id === activePageId) || pages[0];
    if (rawHtml && !activePg.html && pages.length === 1) activePg.html = rawHtml;

    return {
      id: raw.id || BS.uid("proj"),
      title: raw.title || "Untitled Site",
      templateId: raw.templateId || "custom",
      canvasTheme: raw.canvasTheme || lookObj.theme || "dark",
      look: raw.look || lookObj.id,
      tokens: { ...lookObj.tokens, ...(raw.tokens || {}) },
      customPalette: Array.isArray(raw.customPalette) ? raw.customPalette : [],
      masterGuide: { ...baseGuide, ...(raw.masterGuide || {}) },
      googleFonts: Array.isArray(raw.googleFonts) && raw.googleFonts.length ? raw.googleFonts : ["Inter", "Plus Jakarta Sans", "JetBrains Mono"],
      fontPairing: raw.fontPairing || "jakarta-inter",
      customCSS: typeof raw.customCSS === "string" ? raw.customCSS : "",
      customJS: typeof raw.customJS === "string" ? raw.customJS : "",
      cursor: { mode: "none", lerp: 0.18, ...(raw.cursor || {}) },
      pages,
      activePageId,
      html: activePg.html,
      versions: Array.isArray(raw.versions) ? raw.versions : [],
      updatedAt: raw.updatedAt || Date.now()
    };
  };

  BS.pages = {
    getAll() {
      const p = BS.state.project;
      if (!Array.isArray(p.pages) || !p.pages.length) {
        p.pages = [{ id: "page_home", name: "Home", slug: "index", html: p.html || "" }];
        p.activePageId = p.pages[0].id;
      }
      return p.pages;
    },
    getActive() {
      const list = this.getAll();
      return list.find((pg) => pg.id === BS.state.project.activePageId) || list[0];
    },
    syncActiveHtml(htmlStr) {
      const pg = this.getActive();
      if (pg) pg.html = typeof htmlStr === "string" ? htmlStr : (BS.state.project.html || "");
    },
    switchPage(pageId) {
      const list = this.getAll();
      const target = list.find((pg) => pg.id === pageId);
      if (!target) return;
      this.syncActiveHtml(BS.state.project.html);
      BS.state.project.activePageId = target.id;
      BS.state.project.html = target.html || "";
      BS.state.selectedSecId = null;
      BS.state.selectedEl = null;
      BS.canvas?.renderProject();
      BS.pushHistory("page-switch");
      BS.scheduleSave();
      BS.emit("pages:change", { pages: list, activePageId: target.id });
      BS.workspace?.refreshAllVisible();
      BS.codeEditor?.refreshOpenEditors();
      BS.playSound("click");
    },
    switchBySlug(slug) {
      const clean = String(slug || "").replace(/^#\/?/, "").replace(/\.html?$/i, "").replace(/^\/+/, "").toLowerCase();
      const list = this.getAll();
      const target = list.find((pg) => pg.slug.toLowerCase() === clean || pg.name.toLowerCase() === clean || (clean === "" && pg.slug === "index"));
      if (target && target.id !== BS.state.project.activePageId) {
        this.switchPage(target.id);
        return true;
      }
      return false;
    },
    addPage(name = "", starterHtml = "") {
      this.syncActiveHtml(BS.state.project.html);
      const list = this.getAll();
      const num = list.length + 1;
      const cleanName = (name || "").trim() || `Page ${num}`;
      let baseSlug = slugifyPage(cleanName, num - 1);
      let slug = baseSlug;
      let suffix = 2;
      while (list.some((pg) => pg.slug === slug)) { slug = `${baseSlug}-${suffix++}`; }

      const brand = BS.esc(BS.state.project.title || "Meridian");
      const navLinks = list.concat([{ name: cleanName, slug }]).slice(0, 5)
        .map((pg) => `<a href="${pg.slug === "index" ? "index.html" : `${pg.slug}.html`}" data-page-link="${BS.esc(pg.slug)}" contenteditable="true">${BS.esc(pg.name)}</a>`)
        .join("");

      const defaultHtml = starterHtml || `
<header class="bs-section bs-nav" data-sec-id="${BS.uid("sec")}" data-sec-type="navbar" data-sec-label="Navigation bar" data-col-span="12">
  <div class="bs-inner bs-nav-row">
    <a href="index.html" data-page-link="index" class="bs-brand" contenteditable="true">${brand}</a>
    <div class="bs-nav-links">${navLinks}</div>
  </div>
</header>
<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="hero" data-sec-label="${BS.esc(cleanName)} hero" data-col-span="12">
  <div class="bs-inner w-900">
    <h1 contenteditable="true">${BS.esc(cleanName)}</h1>
    <p contenteditable="true">Start composing this page by dragging components, charts, or media directly onto the canvas.</p>
  </div>
</section>`.trim();

      const newPg = { id: BS.uid("page"), name: cleanName, slug, html: defaultHtml };
      list.push(newPg);
      BS.state.project.activePageId = newPg.id;
      BS.state.project.html = newPg.html;
      BS.state.selectedSecId = null;
      BS.state.selectedEl = null;
      BS.canvas?.renderProject();
      BS.pushHistory("add-page");
      BS.saveNow();
      BS.emit("pages:change", { pages: list, activePageId: newPg.id });
      BS.workspace?.refreshAllVisible();
      BS.codeEditor?.refreshOpenEditors();
      BS.playSound("snap");
      BS.toast(`Added page "${cleanName}" (/${slug})`);
      return newPg;
    },
    renamePage(pageId, newName) {
      const list = this.getAll();
      const idx = list.findIndex((pg) => pg.id === pageId);
      if (idx < 0) return;
      const clean = String(newName || "").trim();
      if (!clean) return;
      list[idx].name = clean;
      if (idx > 0) list[idx].slug = slugifyPage(clean, idx);
      BS.saveNow();
      BS.emit("pages:change", { pages: list, activePageId: BS.state.project.activePageId });
      BS.toast(`Renamed page to "${clean}"`);
    },
    duplicatePage(pageId) {
      this.syncActiveHtml(BS.state.project.html);
      const list = this.getAll();
      const src = list.find((pg) => pg.id === pageId);
      if (!src) return;
      return this.addPage(`${src.name} copy`, src.html);
    },
    deletePage(pageId) {
      const list = this.getAll();
      if (list.length <= 1) { BS.toast("At least one page is required"); return; }
      const idx = list.findIndex((pg) => pg.id === pageId);
      if (idx < 0) return;
      const removed = list.splice(idx, 1)[0];
      if (BS.state.project.activePageId === pageId) {
        const next = list[Math.max(0, idx - 1)];
        BS.state.project.activePageId = next.id;
        BS.state.project.html = next.html || "";
        BS.state.selectedSecId = null;
        BS.state.selectedEl = null;
        BS.canvas?.renderProject();
      }
      BS.saveNow();
      BS.emit("pages:change", { pages: list, activePageId: BS.state.project.activePageId });
      BS.workspace?.refreshAllVisible();
      BS.codeEditor?.refreshOpenEditors();
      BS.playSound("pop");
      BS.toast(`Deleted page "${removed.name}"`);
    }
  };

  let saveTimer = null;
  let dirtyPending = false;

  BS.saveNow = async function () {
    clearTimeout(saveTimer);
    saveTimer = null;
    dirtyPending = false;
    setSaveBadge("saving", "Saving...");
    try {
      BS.pages.syncActiveHtml(BS.state.project.html);
      BS.state.project.updatedAt = Date.now();
      try { localStorage.setItem("bs_last_project_id", BS.state.project.id); } catch (_) {}
      await BS.vfs.put("projects", BS.state.project);
      const all = await BS.vfs.getAll("projects");
      BS.state.projectsIndex = all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      if (BS.state.dirHandle && BS.exportStandaloneHTML) {
        try {
          const fh = await BS.state.dirHandle.getFileHandle("index.html", { create: true });
          const writable = await fh.createWritable();
          await writable.write(BS.exportStandaloneHTML());
          await writable.close();
        } catch (_) {}
      }
      setSaveBadge("saved", "Saved");
      BS.emit("project:saved", BS.state.project);
    } catch (err) {
      console.error("[BeStudio save error]", err);
      setSaveBadge("error", "Save error");
      BS.toast("Could not save workspace changes");
    }
  };

  BS.scheduleSave = function () {
    dirtyPending = true;
    try { localStorage.setItem("bs_last_project_id", BS.state.project.id); } catch (_) {}
    setSaveBadge("unsaved", "Unsaved");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { BS.saveNow(); }, 420);
  };

  BS.activateProject = async function (projectData, opts = {}) {
    const { saveToVfs = false, reason = "switch" } = opts;

    // Flush any unsaved edits on the previous project before switching away!
    if (dirtyPending && BS.state.project && BS.state.project.id !== projectData?.id) {
      clearTimeout(saveTimer);
      saveTimer = null;
      dirtyPending = false;
      BS.state.project.updatedAt = Date.now();
      await BS.vfs.put("projects", BS.state.project);
    } else {
      clearTimeout(saveTimer);
      saveTimer = null;
      dirtyPending = false;
    }

    // If opening an existing saved project without overwriting it, pull the freshest copy from IndexedDB
    let source = projectData;
    if (!saveToVfs && projectData?.id) {
      const fresh = await BS.vfs.get("projects", projectData.id);
      if (fresh) source = fresh;
    }

    const proj = BS.normalizeProject(source);
    BS.state.project = proj;
    BS.state.selectedSecId = null;
    BS.state.selectedEl = null;

    // Persist active project ID synchronously BEFORE any async VFS call so browser refresh always reloads this exact project!
    try { localStorage.setItem("bs_last_project_id", proj.id); } catch (_) {}

    if (saveToVfs) {
      proj.updatedAt = Date.now();
      await BS.vfs.put("projects", proj);
    }
    const all = await BS.vfs.getAll("projects");
    BS.state.projectsIndex = all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    history.past = [];
    history.future = [];
    BS.canvas?.renderProject();
    BS.pushHistory(reason);
    setSaveBadge("saved", "Saved");
    BS.emit("project:switched", proj);
    return proj;
  };

  window.addEventListener("beforeunload", () => {
    try {
      if (BS.state.project?.id) localStorage.setItem("bs_last_project_id", BS.state.project.id);
    } catch (_) {}
  });

  BS.createVersion = function (label) {
    const root = document.getElementById("canvas-root");
    const secCount = root ? root.querySelectorAll(":scope > [data-sec-id]").length : 0;
    const versions = BS.state.project.versions || [];
    const num = versions.length + 1;
    const snap = {
      id: BS.uid("ver"),
      num,
      label: label || `Snapshot v${num}`,
      timestamp: Date.now(),
      sectionCount: secCount,
      html: BS.state.project.html,
      tokens: { ...BS.state.project.tokens },
      masterGuide: { ...(BS.state.project.masterGuide || {}) },
      customCSS: BS.state.project.customCSS,
      customJS: BS.state.project.customJS,
      look: BS.state.project.look,
      canvasTheme: BS.state.project.canvasTheme
    };
    versions.unshift(snap);
    BS.state.project.versions = versions;
    BS.scheduleSave();
    BS.emit("versions:change", versions);
    BS.playSound("save");
    BS.toast(`Saved ${snap.label}`);
    return snap;
  };
})();
