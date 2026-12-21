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
      name: "Monochrome dark",
      theme: "dark",
      tokens: {
        "--c-bg": "#0c0c0e",
        "--c-surface": "#141417",
        "--c-surface-alt": "#1c1c21",
        "--c-border": "#27272d",
        "--c-text": "#e4e4e7",
        "--c-text-muted": "#9898a2",
        "--c-primary": "#e4e4e7",
        "--c-primary-ink": "#111113",
        "--c-radius": "16px"
      }
    },
    {
      id: "paper-light",
      name: "Paper light",
      theme: "light",
      tokens: {
        "--c-bg": "#f8f8f6",
        "--c-surface": "#ffffff",
        "--c-surface-alt": "#efefe9",
        "--c-border": "#e1e1da",
        "--c-text": "#18181b",
        "--c-text-muted": "#61616a",
        "--c-primary": "#18181b",
        "--c-primary-ink": "#fafaf9",
        "--c-radius": "14px"
      }
    },
    {
      id: "warm-editorial",
      name: "Warm editorial",
      theme: "light",
      tokens: {
        "--c-bg": "#f5f1ea",
        "--c-surface": "#fcfaf5",
        "--c-surface-alt": "#ebe4d7",
        "--c-border": "#dcd2c1",
        "--c-text": "#221e1a",
        "--c-text-muted": "#6c6358",
        "--c-primary": "#2a241e",
        "--c-primary-ink": "#fcfaf5",
        "--c-radius": "10px"
      }
    },
    {
      id: "swiss-grid",
      name: "Swiss grid",
      theme: "light",
      tokens: {
        "--c-bg": "#ffffff",
        "--c-surface": "#f7f7f7",
        "--c-surface-alt": "#ededed",
        "--c-border": "#d4d4d4",
        "--c-text": "#141414",
        "--c-text-muted": "#555555",
        "--c-primary": "#c93b22",
        "--c-primary-ink": "#ffffff",
        "--c-radius": "4px"
      }
    },
    {
      id: "forest-ink",
      name: "Forest ink",
      theme: "dark",
      tokens: {
        "--c-bg": "#0e1612",
        "--c-surface": "#15211b",
        "--c-surface-alt": "#1d2d25",
        "--c-border": "#283c32",
        "--c-text": "#e4ebe6",
        "--c-text-muted": "#9ab0a3",
        "--c-primary": "#c9e2c5",
        "--c-primary-ink": "#0e1612",
        "--c-radius": "16px"
      }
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

  let saveTimer = null;
  BS.scheduleSave = function () {
    setSaveBadge("unsaved", "Unsaved");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      setSaveBadge("saving", "Saving...");
      try {
        BS.state.project.updatedAt = Date.now();
        await BS.vfs.put("projects", BS.state.project);
        try { localStorage.setItem("bs_last_project_id", BS.state.project.id); } catch (_) {}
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
    }, 420);
  };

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
